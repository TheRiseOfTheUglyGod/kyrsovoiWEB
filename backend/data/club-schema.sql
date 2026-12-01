CREATE TABLE IF NOT EXISTS site_sections (
    id INTEGER PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS section_texts (
    id INTEGER PRIMARY KEY,
    section_id INTEGER NOT NULL REFERENCES site_sections(id) ON DELETE CASCADE,
    block_key TEXT NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    sort_order INTEGER NOT NULL,
    UNIQUE (section_id, block_key)
);

CREATE TABLE IF NOT EXISTS site_images (
    id INTEGER PRIMARY KEY,
    path TEXT NOT NULL UNIQUE,
    alt_text TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS section_images (
    section_id INTEGER NOT NULL REFERENCES site_sections(id) ON DELETE CASCADE,
    image_id INTEGER NOT NULL REFERENCES site_images(id) ON DELETE CASCADE,
    caption TEXT NOT NULL,
    sort_order INTEGER NOT NULL,
    PRIMARY KEY (section_id, image_id)
);

CREATE TABLE IF NOT EXISTS club_news (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    section_id INTEGER NOT NULL REFERENCES site_sections(id) ON DELETE RESTRICT,
    image_id INTEGER REFERENCES site_images(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    news_date TEXT NOT NULL,
    category_id INTEGER NOT NULL REFERENCES categories(id),
    short_text TEXT NOT NULL,
    full_text TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS club_news_section_date ON club_news(section_id, news_date DESC, id DESC);
