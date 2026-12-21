<?php
declare(strict_types=1);
require_once dirname(__DIR__) . '/club-catalog.php';

club_catalog('gallery_images', 'id, title, path, description, details, category_id AS categoryId',
    static fn(array $input): array => [
        'title' => club_text($input, 'title', 160),
        'category_id' => club_category($input, 'gallery'),
        'path' => club_image_path(club_text($input, 'path', 255)),
        'description' => club_text($input, 'description', 2000),
        'details' => club_text($input, 'details', 4000, true),
    ]);
