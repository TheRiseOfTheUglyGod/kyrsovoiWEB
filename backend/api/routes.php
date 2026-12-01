<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/club-http.php';
require_once dirname(__DIR__) . '/club-db.php';

// Загружает все маршруты или один маршрут по идентификатору.
club_api(['GET'], static function (): never {
    $pdo = club_pdo();
    $sql = 'SELECT id, title, category_id AS categoryId, distance_km AS distanceKm,
                   start_point AS startPoint, description, details FROM club_routes';
    if (!array_key_exists('id', $_GET)) {
        club_json_response($pdo->query($sql . ' ORDER BY id')->fetchAll(PDO::FETCH_ASSOC));
    }

    $query = $pdo->prepare($sql . ' WHERE id = :id');
    $query->execute(['id' => club_query_id()]);
    $route = $query->fetch(PDO::FETCH_ASSOC);
    if ($route === false) {
        throw new ClubApiError(404, 'Маршрут не найден');
    }
    club_json_response($route);
});
