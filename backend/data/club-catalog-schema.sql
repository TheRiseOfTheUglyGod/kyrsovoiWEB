CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    scope TEXT,
    code TEXT,
    UNIQUE (scope, code)
);

CREATE TABLE IF NOT EXISTS club_routes (
    id INTEGER PRIMARY KEY,
    category_id INTEGER NOT NULL REFERENCES categories(id),
    title TEXT NOT NULL,
    distance_km REAL NOT NULL CHECK (distance_km > 0),
    start_point TEXT NOT NULL,
    description TEXT NOT NULL,
    details TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS gallery_images (
    id INTEGER PRIMARY KEY,
    category_id INTEGER NOT NULL REFERENCES categories(id),
    title TEXT NOT NULL,
    path TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL
);
