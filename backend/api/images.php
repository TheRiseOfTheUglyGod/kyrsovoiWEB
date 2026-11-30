<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/club-http.php';
require_once dirname(__DIR__) . '/club-db.php';

/** Загружает список локальных иллюстраций для выбора в редакторе. */
function club_read_images(PDO $pdo): array
{
    return $pdo->query('SELECT id, path, alt_text AS altText FROM site_images ORDER BY id')->fetchAll(PDO::FETCH_ASSOC);
}

club_api(['GET'], static function (string $method): never {
    club_json_response(club_read_images(club_pdo()));
});
