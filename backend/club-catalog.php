<?php
declare(strict_types=1);

require_once __DIR__ . '/club-auth.php';

function club_text(array $input, string $key, int $limit, bool $optional = false): ?string
{
    $value = $input[$key] ?? null;
    if ($optional && ($value === null || (is_string($value) && trim($value) === ''))) return null;
    if (!is_string($value) || trim($value) === '' || str_contains($value, "\0")
        || preg_match_all('/./us', trim($value)) > $limit) {
        throw new ClubApiError(422, "Поле $key должно содержать от 1 до $limit символов");
    }
    return trim($value);
}

// Ссылки используются также в href полноразмерной фотографии.
function club_image_path(?string $path): ?string
{
    if ($path !== null && !preg_match('~^(?:/(?!/)|https?://)[^\s\\\\]+$~iu', $path)) {
        throw new ClubApiError(422, 'Укажите путь от корня сайта или адрес http/https');
    }
    return $path;
}

function club_positive(mixed $value): float
{
    if ((!is_int($value) && !is_float($value)) || !is_finite($value) || $value <= 0) {
        throw new ClubApiError(422, 'Ожидается положительное число');
    }
    return (float) $value;
}

function club_category(array $input, string $scope): int
{
    $id = $input['categoryId'] ?? null;
    if (!is_int($id) || !club_query('SELECT id FROM categories WHERE id=? AND scope=?', [$id, $scope])->fetchColumn()) {
        throw new ClubApiError(422, 'Выберите категорию этого раздела');
    }
    return $id;
}

// Имена таблиц и полей задаются только обработчиками, все значения передаются отдельно.
function club_catalog(string $table, string $columns, callable $validate): never
{
    club_api(['GET','POST','PUT','DELETE'], static function (string $method) use ($table, $columns, $validate): never {
        $select = "SELECT $columns FROM $table";
        if ($method === 'GET' && ($table !== 'club_routes' || !isset($_GET['id']))) {
            club_json_response(club_query("$select ORDER BY id")->fetchAll(PDO::FETCH_ASSOC));
        }
        if ($method !== 'GET') club_require_admin();
        $id = $method === 'POST' ? null : club_query_id();
        if ($method === 'DELETE') {
            if (!club_query("DELETE FROM $table WHERE id=?", [$id])->rowCount()) {
                throw new ClubApiError(404, 'Запись не найдена');
            }
            club_json_response(['id' => $id]);
        }
        if ($method !== 'GET') {
            $fields = $validate(club_json_input());
            $keys = array_keys($fields);
            try {
                if ($method === 'POST') {
                    $names = implode(', ', $keys);
                    $marks = implode(', ', array_fill(0, count($keys), '?'));
                    club_query("INSERT INTO $table ($names) VALUES ($marks)", array_values($fields));
                    $id = (int) club_pdo()->lastInsertId();
                } else {
                    $assign = implode('=?, ', $keys) . '=?';
                    club_query("UPDATE $table SET $assign WHERE id=?", [...array_values($fields), $id]);
                }
            } catch (PDOException $e) {
                if ($e->getCode() !== '23000') throw $e;
                throw new ClubApiError(422, $table === 'gallery_images' ? 'Путь уже используется' : 'Проверьте значения полей');
            }
        }
        $row = club_query("$select WHERE id=?", [$id])->fetch(PDO::FETCH_ASSOC);
        if (!$row) throw new ClubApiError(404, $table === 'club_routes' ? 'Маршрут не найден' : 'Запись не найдена');
        club_json_response($row, $method === 'POST' ? 201 : 200);
    });
}
