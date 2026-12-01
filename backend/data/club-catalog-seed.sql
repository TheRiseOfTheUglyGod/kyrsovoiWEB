WITH seed(id, name, scope, code) AS (VALUES
    (1, 'Заезды и гонки', 'news', 'rides'),
    (2, 'Тренировки', 'news', 'training'),
    (3, 'Обучение', 'news', 'education'),
    (4, 'Обслуживание', 'news', 'maintenance'),
    (5, 'Начальный уровень', 'routes', 'beginner'),
    (6, 'Продвинутый уровень', 'routes', 'advanced'),
    (7, 'Клубные выезды', 'gallery', 'club-rides'),
    (8, 'Маршруты и пейзажи', 'gallery', 'landscapes'),
    (9, 'Жизнь клуба', 'gallery', 'club-life')
)
INSERT INTO categories (id, name, scope, code)
SELECT id, name, scope, code FROM seed WHERE NOT EXISTS (SELECT 1 FROM categories);

WITH seed(id, code, block_key, km, start, details) AS (VALUES
    (1, 'beginner', 'embankment', 35, 'Клубный дом', 'От клубного дома группа спускается к реке, едет по набережной и возвращается через лесную дорогу. На маршруте две остановки. Возьмите шлем, воду и запасную камеру.'),
    (2, 'beginner', 'stadium', 6, 'Стадион', 'Круг начинается на стадионе. После разминки можно пройти его несколько раз в удобном темпе. Подходит для отработки поворотов и езды в группе.'),
    (3, 'advanced', 'hills', 60, 'Клубный дом', 'Маршрут проходит по холмистой трассе с длинными подъёмами. Перед выездом проверьте тормоза и запас воды. Темп и места остановок обсуждаются перед стартом.')
)
INSERT INTO club_routes (id, category_id, title, distance_km, start_point, description, details)
SELECT seed.id, c.id, t.title, seed.km, seed.start, t.body, seed.details
FROM seed
JOIN categories c ON c.scope = 'routes' AND c.code = seed.code
JOIN site_sections s ON s.slug = 'routes'
JOIN section_texts t ON t.section_id = s.id AND t.block_key = seed.block_key
WHERE NOT EXISTS (SELECT 1 FROM club_routes);

WITH seed(id, code, title, description) AS (VALUES
    (1, 'club-rides', 'Утренний выезд', 'Велосипедисты на участке дороги вдоль реки.'),
    (2, 'landscapes', 'Дорога по набережной', 'Изгиб набережной рядом с водой и деревьями.'),
    (3, 'landscapes', 'Лесной участок', 'Маршрут по тропе среди сосен.'),
    (4, 'club-rides', 'Заезд по холмам', 'Группа проходит подъём на загородной трассе.'),
    (5, 'club-life', 'Мастерская клуба', 'Велосипед и инструменты для обслуживания.'),
    (6, 'club-life', 'Занятие на стадионе', 'Тренировка техники на площадке.'),
    (7, 'landscapes', 'Остановка у реки', 'Место отдыха на берегу во время поездки.'),
    (8, 'club-rides', 'Финиш заезда', 'Велосипедисты у финишной отметки.')
)
INSERT INTO gallery_images (id, category_id, title, path, description)
SELECT seed.id, c.id, seed.title, '/images/gallery/gallery' || seed.id || '.svg', seed.description
FROM seed JOIN categories c ON c.scope = 'gallery' AND c.code = seed.code
WHERE NOT EXISTS (SELECT 1 FROM gallery_images);
