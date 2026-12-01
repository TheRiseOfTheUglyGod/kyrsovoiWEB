<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/club-http.php';
require_once dirname(__DIR__) . '/club-db.php';

/** Загружает разделы для меню или содержимое одного раздела по коду. */
function club_read_sections(PDO $pdo): array
{
    if (!array_key_exists('slug', $_GET)) {
        $sections = $pdo->query(
            'SELECT id, slug, title FROM site_sections ORDER BY sort_order, id'
        )->fetchAll(PDO::FETCH_ASSOC);
        if (($_GET['include'] ?? null) === 'content') {
            foreach ($sections as &$section) {
                $section = club_section_content($pdo, $section);
            }
        }
        return $sections;
    }

    $slug = $_GET['slug'];
    if (!is_string($slug) || !preg_match('/\A[a-z][a-z0-9-]{0,63}\z/', $slug)) {
        throw new ClubApiError(422, 'Недопустимый код раздела');
    }

    $sectionQuery = $pdo->prepare('SELECT id, slug, title FROM site_sections WHERE slug = :slug');
    $sectionQuery->execute(['slug' => $slug]);
    $section = $sectionQuery->fetch(PDO::FETCH_ASSOC);
    if ($section === false) {
        throw new ClubApiError(404, 'Раздел не найден');
    }
    return club_section_content($pdo, $section);
}

/** Добавляет к разделу тексты и изображения из связанных таблиц. */
function club_section_content(PDO $pdo, array $section): array
{
    $blocks = $pdo->prepare(
        'SELECT block_key AS key, title, body FROM section_texts
         WHERE section_id = :id ORDER BY sort_order, id'
    );
    $blocks->execute(['id' => $section['id']]);
    $images = $pdo->prepare(
        'SELECT i.id, i.path, i.alt_text AS altText, si.caption
         FROM section_images si JOIN site_images i ON i.id = si.image_id
         WHERE si.section_id = :id ORDER BY si.sort_order, i.id'
    );
    $images->execute(['id' => $section['id']]);

    $section['blocks'] = $blocks->fetchAll(PDO::FETCH_ASSOC);
    $section['images'] = $images->fetchAll(PDO::FETCH_ASSOC);
    return $section;
}

// Отправляет клиенту список разделов или содержимое выбранного раздела.
club_api(['GET'], static function (): never {
    club_json_response(club_read_sections(club_pdo()));
});
