<?php
declare(strict_types=1);

final class ClubApiError extends RuntimeException
{
    public function __construct(public readonly int $status, string $message)
    {
        parent::__construct($message);
    }
}

/** Отправляет клиенту JSON и завершает обработку запроса. */
function club_json_response(array $payload, int $status = 200): never
{
    $json = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    http_response_code($status);
    echo $json;
    exit;
}

/** Направляет HTTP-запрос обработчику и преобразует ошибки в ответы JSON. */
function club_api(array $methods, callable $handler): never
{
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($method === 'OPTIONS' || !in_array($method, $methods, true)) {
        header('Allow: ' . implode(', ', [...$methods, 'OPTIONS']));
        if ($method === 'OPTIONS') {
            http_response_code(204);
            exit;
        }
        club_json_response(['error' => 'Метод не поддерживается'], 405);
    }

    try {
        $handler($method);
    } catch (ClubApiError $exception) {
        club_json_response(['error' => $exception->getMessage()], $exception->status);
    } catch (Throwable $exception) {
        error_log((string) $exception);
        club_json_response(['error' => 'Не удалось обработать запрос'], 500);
    }
    exit;
}

/** Читает тело запроса и проверяет, что получен JSON-объект. */
function club_json_input(): array
{
    $contentType = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
    if ($contentType !== 'application/json') {
        throw new ClubApiError(415, 'Ожидается Content-Type: application/json');
    }

    $body = file_get_contents('php://input', false, null, 0, 65537);
    if ($body === false) {
        throw new ClubApiError(400, 'Не удалось прочитать тело запроса');
    }
    if (strlen($body) > 65536) {
        throw new ClubApiError(413, 'Слишком большой запрос');
    }

    try {
        $payload = json_decode($body, false, 32, JSON_THROW_ON_ERROR);
    } catch (JsonException) {
        throw new ClubApiError(400, 'Некорректный JSON');
    }
    if (!$payload instanceof stdClass) {
        throw new ClubApiError(400, 'Ожидается JSON-объект');
    }
    return (array) $payload;
}

/** Проверяет идентификатор, полученный из параметра id в адресе. */
function club_query_id(): int
{
    $value = $_GET['id'] ?? null;
    if (!is_string($value) || !preg_match('/\A[1-9][0-9]*\z/', $value)) {
        throw new ClubApiError(422, 'Укажите положительный целый id');
    }
    $id = filter_var($value, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if ($id === false) {
        throw new ClubApiError(422, 'Идентификатор выходит за допустимый диапазон');
    }
    return $id;
}
