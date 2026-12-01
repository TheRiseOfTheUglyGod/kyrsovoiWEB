<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/club-http.php';
require_once dirname(__DIR__) . '/club-db.php';

// Возвращает категории всех разделов из базы.
club_api(['GET'], static function (): never {
    $rows = club_pdo()->query('SELECT id, name, scope, code FROM categories ORDER BY id');
    club_json_response($rows->fetchAll(PDO::FETCH_ASSOC));
});
