<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

const CLUB_NEWS_CATEGORIES = ['rides', 'training', 'education', 'maintenance'];

/** Проверяет отметку о выполненной миграции в SQLite. */
function club_is_initialized(PDO $pdo): bool
{
    $table = $pdo->query(
        "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'club_migrations'"
    )->fetchColumn();

    return $table !== false && $pdo->query('SELECT 1 FROM club_migrations WHERE version = 1')->fetchColumn() !== false;
}

/** Читает SQL из файла миграции и выполняет его внутри текущей транзакции. */
function club_run_sql_file(PDO $pdo, string $name): void
{
    $sql = file_get_contents(__DIR__ . '/data/' . $name);
    if ($sql === false) {
        throw new RuntimeException('Не удалось прочитать ' . $name);
    }
    $pdo->exec($sql);
}

/** Переносит исходные новости из JSON в SQLite с сохранением идентификаторов. */
function club_import_news(PDO $pdo): void
{
    $source = file_get_contents(__DIR__ . '/data/news.json');
    if ($source === false) {
        throw new RuntimeException('Не удалось прочитать исходные новости');
    }
    $items = json_decode($source, true, 512, JSON_THROW_ON_ERROR);
    $categories = [
        1 => 'rides',
        2 => 'training',
        3 => 'rides',
        4 => 'education',
        5 => 'maintenance',
    ];
    if (!is_array($items) || !array_is_list($items) || count($items) !== count($categories)) {
        throw new RuntimeException('Неверный состав исходных новостей');
    }
    $insert = $pdo->prepare(
        "INSERT INTO club_news (id, section_id, image_id, title, news_date, category, short_text, full_text)
         SELECT :id, s.id, i.id, :title, :date, :category, :shortText, :fullText
         FROM site_sections s CROSS JOIN site_images i
         WHERE s.slug = 'news' AND i.path = :image"
    );
    foreach ($items as $item) {
        $id = (int) $item['id'];
        if (!isset($categories[$id])) {
            throw new RuntimeException('Неизвестный идентификатор исходной новости');
        }
        $insert->execute([
            'id' => $id,
            'title' => $item['title'],
            'date' => $item['date'],
            'category' => $categories[$id],
            'shortText' => $item['shortText'],
            'fullText' => $item['fullText'],
            'image' => $item['image'],
        ]);
        if ($insert->rowCount() !== 1) {
            throw new RuntimeException('Не удалось перенести новость #' . $id);
        }
    }
}

/** Открывает SQLite и один раз применяет схему и начальные данные. */
function club_pdo(): PDO
{
    $pdo = mivlgu_pdo();
    if (club_is_initialized($pdo)) {
        return $pdo;
    }

    // Блокировка записи и повторная проверка защищают от двух одновременных первых запросов.
    $pdo->exec('BEGIN IMMEDIATE');
    try {
        if (!club_is_initialized($pdo)) {
            club_run_sql_file($pdo, 'club-schema.sql');
            club_run_sql_file($pdo, 'club-seed.sql');
            club_import_news($pdo);
            $pdo->exec('CREATE TABLE club_migrations (version INTEGER PRIMARY KEY)');
            $pdo->exec('INSERT INTO club_migrations (version) VALUES (1)');
        }
        $pdo->exec('COMMIT');
    } catch (Throwable $exception) {
        $pdo->exec('ROLLBACK');
        throw $exception;
    }

    return $pdo;
}
