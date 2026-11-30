<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/club-http.php';
require_once dirname(__DIR__) . '/club-db.php';

const CLUB_NEWS_SELECT = "
    SELECT n.id, n.title, n.news_date AS date, n.category, n.image_id AS imageId,
           i.path AS image, i.alt_text AS imageAlt, n.short_text AS shortText,
           n.full_text AS fullText
    FROM club_news n
    JOIN site_sections s ON s.id = n.section_id
    LEFT JOIN site_images i ON i.id = n.image_id
    WHERE s.slug = 'news'
";

/** Читает список новостей или одну запись по id из SQLite. */
function club_read_news(PDO $pdo, ?int $id = null): array
{
    if ($id === null) {
        return $pdo->query(CLUB_NEWS_SELECT . ' ORDER BY n.news_date DESC, n.id DESC')->fetchAll(PDO::FETCH_ASSOC);
    }

    $query = $pdo->prepare(CLUB_NEWS_SELECT . ' AND n.id = :id');
    $query->execute(['id' => $id]);
    $row = $query->fetch(PDO::FETCH_ASSOC);
    if ($row === false) {
        throw new ClubApiError(404, 'Новость не найдена');
    }
    return $row;
}

/** Проверяет, что текстовое поле содержит допустимое число символов. */
function club_news_text(array $input, string $key, string $label, int $limit): string
{
    $value = $input[$key] ?? null;
    if (!is_string($value)) {
        throw new ClubApiError(422, $label . ' — обязательное текстовое поле');
    }
    $value = trim($value);
    if ($value === '' || str_contains($value, "\0") || preg_match_all('/./us', $value) > $limit) {
        throw new ClubApiError(422, $label . ' — от 1 до ' . $limit . ' символов');
    }
    return $value;
}

/** Проверяет поля новости и наличие выбранного изображения в SQLite. */
function club_news_fields(PDO $pdo, array $input): array
{
    $title = club_news_text($input, 'title', 'Заголовок', 160);
    $shortText = club_news_text($input, 'shortText', 'Краткий текст', 500);
    $fullText = club_news_text($input, 'fullText', 'Полный текст', 8000);
    $date = club_news_text($input, 'date', 'Дата', 10);
    if (!preg_match('/\A([0-9]{4})-([0-9]{2})-([0-9]{2})\z/', $date, $parts)
        || !checkdate((int) $parts[2], (int) $parts[3], (int) $parts[1])) {
        throw new ClubApiError(422, 'Укажите существующую дату в формате YYYY-MM-DD');
    }

    $category = $input['category'] ?? null;
    if (!in_array($category, CLUB_NEWS_CATEGORIES, true)) {
        throw new ClubApiError(422, 'Выберите допустимую категорию');
    }

    $imageId = $input['imageId'] ?? null;
    if ($imageId !== null) {
        if (!is_int($imageId) || $imageId < 1) {
            throw new ClubApiError(422, 'Укажите идентификатор изображения или null');
        }
        $query = $pdo->prepare('SELECT 1 FROM site_images WHERE id = :id');
        $query->execute(['id' => $imageId]);
        if ($query->fetchColumn() === false) {
            throw new ClubApiError(422, 'Выбранное изображение не найдено');
        }
    }

    return compact('title', 'shortText', 'fullText', 'date', 'category', 'imageId');
}

/** Сохраняет новость и возвращает запись из той же транзакции. */
function club_save_news(PDO $pdo, array $fields, ?int $id): array
{
    $pdo->beginTransaction();
    try {
        if ($id === null) {
            $query = $pdo->prepare(
                "INSERT INTO club_news (section_id, image_id, title, news_date, category, short_text, full_text)
                 VALUES ((SELECT id FROM site_sections WHERE slug = 'news'),
                         :imageId, :title, :date, :category, :shortText, :fullText)"
            );
            $query->execute($fields);
            $id = (int) $pdo->lastInsertId();
        } else {
            $query = $pdo->prepare(
                "UPDATE club_news SET image_id = :imageId, title = :title, news_date = :date,
                     category = :category, short_text = :shortText, full_text = :fullText
                 WHERE id = :id AND section_id = (SELECT id FROM site_sections WHERE slug = 'news')"
            );
            $query->execute([...$fields, 'id' => $id]);
        }

        $row = club_read_news($pdo, $id);
        $pdo->commit();
        return $row;
    } catch (Throwable $exception) {
        $pdo->rollBack();
        throw $exception;
    }
}

/** Удаляет запись по id и сообщает, существовала ли она. */
function club_delete_news(PDO $pdo, int $id): void
{
    $query = $pdo->prepare(
        "DELETE FROM club_news
         WHERE id = :id AND section_id = (SELECT id FROM site_sections WHERE slug = 'news')"
    );
    $query->execute(['id' => $id]);
    if ($query->rowCount() === 0) {
        throw new ClubApiError(404, 'Новость не найдена');
    }
}

club_api(['GET', 'POST', 'PUT', 'DELETE'], static function (string $method): never {
    $pdo = club_pdo();
    if ($method === 'GET') {
        $id = array_key_exists('id', $_GET) ? club_query_id() : null;
        club_json_response(club_read_news($pdo, $id));
    }
    if ($method === 'DELETE') {
        $id = club_query_id();
        club_delete_news($pdo, $id);
        club_json_response(['id' => $id]);
    }

    $id = $method === 'PUT' ? club_query_id() : null;
    $fields = club_news_fields($pdo, club_json_input());
    $saved = club_save_news($pdo, $fields, $id);
    if ($method === 'POST') {
        header('Location: /api/news.php?id=' . $saved['id']);
    }
    club_json_response($saved, $method === 'POST' ? 201 : 200);
});
