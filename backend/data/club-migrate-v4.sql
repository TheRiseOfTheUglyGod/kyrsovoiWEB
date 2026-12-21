CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    login TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin','user')),
    created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    price REAL NOT NULL CHECK(price > 0),
    kind TEXT NOT NULL CHECK(kind IN ('equipment','training','rental')),
    image_path TEXT,
    created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS cart_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL CHECK(quantity > 0),
    UNIQUE(user_id, product_id)
);
CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    status TEXT NOT NULL CHECK(status IN ('new','processing','done','cancelled')),
    total REAL NOT NULL CHECK(total >= 0),
    created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    price REAL NOT NULL,
    quantity INTEGER NOT NULL CHECK(quantity > 0)
);

INSERT INTO site_sections (slug, title, sort_order)
SELECT 'shop', 'Магазин', 45 WHERE NOT EXISTS (SELECT 1 FROM site_sections WHERE slug='shop');

WITH seed(title, description, price, kind) AS (VALUES
    ('Велошлем', 'Лёгкий шлем с вентиляцией и регулировкой обхвата для городских поездок.', 3500, 'equipment'),
    ('Клубное джерси', 'Велофутболка с коротким рукавом и тремя карманами на спине.', 2800, 'equipment'),
    ('Фляга', 'Мягкая фляга на 750 мл для стандартного держателя на раме.', 600, 'equipment'),
    ('Персональная тренировка', 'Час с тренером на площадке. Разберём посадку, торможение и повороты.', 1500, 'training'),
    ('Пакет из 5 тренировок', 'Пять занятий по часу с индивидуальным планом развития выносливости.', 6500, 'training'),
    ('Прокат велосипеда на день', 'Городской велосипед и замок с утра до закрытия клуба.', 1200, 'rental'),
    ('Прокат на выходные', 'Велосипед для двухдневной поездки с субботы до вечера воскресенья.', 2000, 'rental'),
    ('Мастер-класс по обслуживанию', 'Научитесь менять камеру, смазывать цепь и настраивать тормоза.', 1800, 'training')
)
INSERT INTO products(title, description, price, kind, created_at)
SELECT title, description, price, kind, date('now') FROM seed WHERE NOT EXISTS (SELECT 1 FROM products);
