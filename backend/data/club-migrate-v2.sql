CREATE TABLE IF NOT EXISTS club_news_v2 (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    section_id INTEGER NOT NULL REFERENCES site_sections(id) ON DELETE RESTRICT,
    image_id INTEGER REFERENCES site_images(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    news_date TEXT NOT NULL,
    category_id INTEGER NOT NULL REFERENCES categories(id),
    short_text TEXT NOT NULL,
    full_text TEXT NOT NULL
);

-- LEFT JOIN оставляет строку на месте проверки NOT NULL, если категория отсутствует.
INSERT INTO club_news_v2 (id, section_id, image_id, title, news_date, category_id, short_text, full_text)
SELECT n.id, n.section_id, n.image_id, n.title, n.news_date, c.id, n.short_text, n.full_text
FROM club_news n LEFT JOIN categories c ON c.scope = 'news' AND c.code = n.category;

-- Сохраняет счётчик, чтобы ранее удалённые идентификаторы не использовались снова.
INSERT INTO sqlite_sequence (name, seq)
SELECT 'club_news_v2', seq FROM sqlite_sequence
WHERE name = 'club_news' AND NOT EXISTS (SELECT 1 FROM sqlite_sequence WHERE name = 'club_news_v2');
UPDATE sqlite_sequence
SET seq = MAX(seq, COALESCE((SELECT seq FROM sqlite_sequence WHERE name = 'club_news'), 0))
WHERE name = 'club_news_v2';

DROP TABLE club_news;
ALTER TABLE club_news_v2 RENAME TO club_news;
CREATE INDEX IF NOT EXISTS club_news_section_date ON club_news(section_id, news_date DESC, id DESC);
