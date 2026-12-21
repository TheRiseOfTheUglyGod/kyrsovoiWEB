<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/club-catalog.php';

const CLUB_GALLERY_COLUMNS = 'id, title, path, description, details, category_id AS categoryId';

function club_gallery_fields(array $input): array
{
    return [
        'title' => club_text($input, 'title', 160),
        'category_id' => club_category($input, 'gallery'),
        'path' => club_image_path(club_text($input, 'path', 255)),
        'description' => club_text($input, 'description', 2000),
        'details' => club_text($input, 'details', 4000, true),
    ];
}

// Проверяем содержимое на сервере, не доверяем имени и расширению файла.
function club_gallery_upload(): array
{
    $file = $_FILES['photo'] ?? [];
    if (($file['error'] ?? null) !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) {
        throw new ClubApiError(422, 'Выберите фотографию размером до 8 МБ');
    }
    if ($file['size'] > 8 * 1024 * 1024) throw new ClubApiError(422, 'Размер фотографии превышает 8 МБ');
    $tmp = $file['tmp_name'];
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($tmp);
    $info = @getimagesize($tmp);
    if (!$info || !in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true) || $info['mime'] !== $mime) {
        throw new ClubApiError(422, 'Поддерживаются JPEG, PNG и WebP');
    }
    if ($info[0] * $info[1] > 24000000 || max($info[0], $info[1]) > 12000) {
        throw new ClubApiError(422, 'Слишком большое разрешение фотографии (до 24 Мп и 12 000 пикселей по стороне)');
    }
    $content = file_get_contents($tmp);
    // В учебном образе GD не декодирует WebP. Для него проверяем длину контейнера RIFF.
    $valid = $mime === 'image/webp'
        ? unpack('V', substr($content, 4, 4))[1] + 8 === strlen($content)
        : (bool) @imagecreatefromstring($content);
    if (!$valid) throw new ClubApiError(422, 'Не удалось прочитать фотографию');
    return [$mime, $content];
}

// PHP разбирает multipart в POST. При замене передаём id в строке запроса.
if ($_SERVER['REQUEST_METHOD'] === 'POST' && str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'multipart/form-data')) {
    club_api(['POST'], static function (): never {
        club_require_admin();
        $id = isset($_GET['id']) ? club_query_id() : null;
        [$mime, $content] = club_gallery_upload();
        $token = bin2hex(random_bytes(16));
        $fields = club_gallery_fields([
            ...$_POST,
            'categoryId' => filter_var($_POST['categoryId'] ?? null, FILTER_VALIDATE_INT),
            'path' => '/api/photo.php?key=' . $token,
        ]);
        $pdo = club_pdo();
        $pdo->beginTransaction();
        try {
            if ($id === null) {
                club_query('INSERT INTO gallery_images(title, category_id, path, description, details)
                    VALUES (:title, :category_id, :path, :description, :details)', $fields);
                $id = (int) $pdo->lastInsertId();
            } else {
                $updated = club_query('UPDATE gallery_images SET title=:title, category_id=:category_id,
                    path=:path, description=:description, details=:details WHERE id=:id', [...$fields, 'id' => $id]);
                if (!$updated->rowCount()) throw new ClubApiError(404, 'Фотография не найдена');
            }
            $stmt = $pdo->prepare('INSERT INTO gallery_files(gallery_id, token, mime, content) VALUES (?,?,?,?)
                ON CONFLICT(gallery_id) DO UPDATE SET token=excluded.token, mime=excluded.mime, content=excluded.content');
            $stmt->bindValue(1, $id, PDO::PARAM_INT);
            $stmt->bindValue(2, $token);
            $stmt->bindValue(3, $mime);
            $stmt->bindValue(4, $content, PDO::PARAM_LOB);
            $stmt->execute();
            $row = club_query('SELECT ' . CLUB_GALLERY_COLUMNS . ' FROM gallery_images WHERE id=?', [$id])->fetch(PDO::FETCH_ASSOC);
            $pdo->commit();
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }
        club_json_response($row, isset($_GET['id']) ? 200 : 201);
    });
}

// Сохраняем прежний JSON API, в том числе редактирование текста без замены снимка.
club_catalog('gallery_images', CLUB_GALLERY_COLUMNS, 'club_gallery_fields');
