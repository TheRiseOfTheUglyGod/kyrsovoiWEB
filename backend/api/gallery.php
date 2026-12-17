<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/club-http.php';
require_once dirname(__DIR__) . '/club-db.php';

// Читает фотографии галереи и их категории из базы.
club_api(['GET'], static function (): never {
    $rows = club_pdo()->query(
        'SELECT id, title, path, description, details, category_id AS categoryId FROM gallery_images ORDER BY id'
    );
    club_json_response($rows->fetchAll(PDO::FETCH_ASSOC));
});
