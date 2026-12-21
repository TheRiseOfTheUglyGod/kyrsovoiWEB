<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/club-http.php';
require_once dirname(__DIR__) . '/club-db.php';

// Отдаём только проверенные растровые изображения, без доступа к файлам по пути.
club_api(['GET'], static function (): never {
    $token = $_GET['key'] ?? '';
    if (!is_string($token) || !preg_match('/^[a-f0-9]{32}$/D', $token)) {
        throw new ClubApiError(404, 'Фотография не найдена');
    }
    $photo = club_query('SELECT mime, content FROM gallery_files WHERE token=?', [$token])->fetch(PDO::FETCH_ASSOC);
    if (!$photo) throw new ClubApiError(404, 'Фотография не найдена');
    header('Content-Type: ' . $photo['mime']);
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: private, max-age=3600');
    echo $photo['content'];
    exit;
});
