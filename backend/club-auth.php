<?php
declare(strict_types=1);

require_once __DIR__ . '/club-http.php';
require_once __DIR__ . '/club-db.php';

// Сессия сайта независима от учебного SQL-клиента.
function club_session_start(): void
{
    if (session_status() === PHP_SESSION_NONE) {
        session_name('VELOCLUBSID');
        session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax', 'path' => '/']);
        if (!is_dir(session_save_path()) || !is_writable(session_save_path())) {
            session_save_path(sys_get_temp_dir());
        }
        if (!session_start()) {
            throw new RuntimeException('Сессия недоступна');
        }
    }
}

// Роль всегда читаем из базы, даже если пользователь уже вошёл.
function club_current_user(): ?array
{
    club_session_start();
    if (!isset($_SESSION['user_id'])) return null;
    $user = club_query('SELECT id, login, role FROM users WHERE id = ?', [$_SESSION['user_id']])->fetch(PDO::FETCH_ASSOC);
    if (!$user) $_SESSION = [];
    return $user ?: null;
}

function club_require_user(): array
{
    return club_current_user() ?? throw new ClubApiError(401, 'Требуется вход');
}

function club_require_admin(): array
{
    $user = club_require_user();
    if ($user['role'] !== 'admin') throw new ClubApiError(403, 'Недостаточно прав');
    return $user;
}
