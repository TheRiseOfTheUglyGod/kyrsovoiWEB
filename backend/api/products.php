<?php
declare(strict_types=1);
require_once dirname(__DIR__) . '/club-catalog.php';

club_catalog('products', 'id, title, description, price, kind, image_path AS imagePath',
    static function (array $input): array {
        if (!in_array($input['kind'] ?? null, ['equipment','training','rental'], true)) {
            throw new ClubApiError(422, 'Выберите тип товара');
        }
        $fields = [
            'title' => club_text($input, 'title', 160),
            'description' => club_text($input, 'description', 2000),
            'price' => club_positive($input['price'] ?? null),
            'kind' => $input['kind'],
            'image_path' => club_image_path(club_text($input, 'imagePath', 255, true)),
        ];
        if ($_SERVER['REQUEST_METHOD'] === 'POST') $fields['created_at'] = date('c');
        return $fields;
    });
