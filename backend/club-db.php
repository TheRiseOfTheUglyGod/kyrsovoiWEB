<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

/** Читает номер последней миграции из SQLite. */
function club_schema_version(PDO $pdo): int
{
    $table = $pdo->query(
        "SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'club_migrations'"
    )->fetchColumn();

    return $table === false ? 0 : (int) $pdo->query('SELECT MAX(version) FROM club_migrations')->fetchColumn();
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
    if (!is_array($items) || !array_is_list($items) || $items === []) {
        throw new RuntimeException('Неверный состав исходных новостей');
    }
    $insert = $pdo->prepare(
        "INSERT INTO club_news (id, section_id, image_id, title, news_date, category_id, short_text, full_text)
         SELECT :id, s.id, i.id, :title, :date, c.id, :shortText, :fullText
         FROM site_sections s CROSS JOIN site_images i
         JOIN categories c ON c.scope = 'news' AND c.code = :category
         WHERE s.slug = 'news' AND i.path = :image"
    );
    foreach ($items as $item) {
        $id = (int) $item['id'];
        $insert->execute([
            'id' => $id,
            'title' => $item['title'],
            'date' => $item['date'],
            'category' => $item['category'],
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
    if (club_schema_version($pdo) >= 5) {
        return $pdo;
    }

    // Блокировка записи и повторная проверка защищают от двух одновременных первых запросов.
    $pdo->exec('BEGIN IMMEDIATE');
    try {
        $version = club_schema_version($pdo);
        if ($version < 2) {
            club_run_sql_file($pdo, 'club-catalog-schema.sql');
            if ($version === 0) {
                club_run_sql_file($pdo, 'club-schema.sql');
                club_run_sql_file($pdo, 'club-seed.sql');
            }
            club_run_sql_file($pdo, 'club-catalog-seed.sql');
            if ($version === 0) {
                if (!(int) $pdo->query('SELECT COUNT(*) FROM club_news')->fetchColumn()) {
                    club_import_news($pdo);
                }
            } else {
                club_run_sql_file($pdo, 'club-migrate-v2.sql');
            }
            $pdo->exec('CREATE TABLE IF NOT EXISTS club_migrations (version INTEGER PRIMARY KEY)');
            $pdo->exec('INSERT INTO club_migrations (version) VALUES (2)');
        }
        if ($version < 3) {
            club_run_sql_file($pdo, 'club-migrate-v3.sql');
            $pdo->exec('INSERT INTO club_migrations (version) VALUES (3)');
        }
        if ($version < 4) {
            club_run_sql_file($pdo, 'club-migrate-v4.sql');
            $pdo->prepare('INSERT INTO club_migrations (version) VALUES (4)')->execute();
            club_seed_users($pdo);
        }
        if ($version < 5) {
            club_run_sql_file($pdo, 'club-migrate-v5.sql');
            $pdo->prepare('INSERT INTO club_migrations (version) VALUES (5)')->execute();
        }
        $pdo->exec('COMMIT');
    } catch (Throwable $exception) {
        $pdo->exec('ROLLBACK');
        throw $exception;
    }

    return $pdo;
}

/** Создаёт учебные записи один раз, сохраняя только хеши. */
function club_seed_users(PDO $pdo): void
{
    $count = $pdo->prepare('SELECT COUNT(*) FROM users');
    $count->execute();
    if ($count->fetchColumn() > 0) return;
    $insert = $pdo->prepare('INSERT INTO users(login, password_hash, role, created_at) VALUES (?, ?, ?, ?)');
    foreach (['admin', 'user'] as $login) {
        $insert->execute([$login, password_hash($login . '123', PASSWORD_DEFAULT), $login, date('c')]);
    }
}

// Новые обработчики используют общее соединение и параметры PDO.
function club_query(string $sql, array $params = []): PDOStatement
{
    $stmt = club_pdo()->prepare($sql);
    $stmt->execute($params);
    return $stmt;
}
