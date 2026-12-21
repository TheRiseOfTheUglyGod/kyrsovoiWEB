<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/club-auth.php';

club_api(['GET', 'POST', 'DELETE'], static function (string $method): never {
    club_session_start();
    if ($method === 'GET') club_json_response(['user' => club_current_user()]);
    if ($method === 'DELETE') {
        $_SESSION = [];
        session_destroy();
        setcookie(session_name(), '', ['expires' => 1, 'path' => '/', 'httponly' => true, 'samesite' => 'Lax']);
        club_json_response(['ok' => true]);
    }
    $input = club_json_input();
    if (!is_string($input['login'] ?? null) || !is_string($input['password'] ?? null)) {
        throw new ClubApiError(422, 'Введите логин и пароль');
    }
    $row = club_query('SELECT id, password_hash FROM users WHERE login = ?', [trim($input['login'])])->fetch(PDO::FETCH_ASSOC);
    if (!$row || !password_verify($input['password'], $row['password_hash'])) {
        throw new ClubApiError(401, 'Неверный логин или пароль');
    }
    session_regenerate_id(true);
    $_SESSION = ['user_id' => $row['id']];
    club_json_response(['user' => club_current_user()]);
});
