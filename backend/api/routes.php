<?php
declare(strict_types=1);
require_once dirname(__DIR__) . '/club-catalog.php';

club_catalog('club_routes', 'id, title, category_id AS categoryId, distance_km AS distanceKm,
    start_point AS startPoint, description, details', static fn(array $input): array => [
    'title' => club_text($input, 'title', 160),
    'category_id' => club_category($input, 'routes'),
    'distance_km' => club_positive($input['distanceKm'] ?? null),
    'start_point' => club_text($input, 'startPoint', 255),
    'description' => club_text($input, 'description', 4000),
    'details' => club_text($input, 'details', 8000),
]);
