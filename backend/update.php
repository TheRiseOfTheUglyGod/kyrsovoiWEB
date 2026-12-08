<?php
require_once __DIR__ . '/club-db.php';

$pdo = club_pdo();
$pdo->exec("UPDATE gallery_images SET path = REPLACE(path, '.svg', '.jpg')");

echo "Успех! Картинки в базе обновлены.";