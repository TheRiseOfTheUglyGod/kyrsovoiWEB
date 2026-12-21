-- Загруженная фотография хранится вместе с карточкой. Статические иллюстрации остаются в public.
CREATE TABLE IF NOT EXISTS gallery_files (
    gallery_id INTEGER PRIMARY KEY REFERENCES gallery_images(id) ON DELETE CASCADE,
    token TEXT NOT NULL UNIQUE,
    mime TEXT NOT NULL CHECK(mime IN ('image/jpeg','image/png','image/webp')),
    content BLOB NOT NULL
);

-- Устанавливаем фотографии только для исходных товаров без своего изображения.
UPDATE products SET image_path='/images/products/helmet.webp' WHERE title='Велошлем' AND image_path IS NULL;
UPDATE products SET image_path='/images/products/jersey.webp' WHERE title='Клубное джерси' AND image_path IS NULL;
UPDATE products SET image_path='/images/products/bottle.webp' WHERE title='Фляга' AND image_path IS NULL;
UPDATE products SET image_path='/images/products/coach.webp' WHERE title='Персональная тренировка' AND image_path IS NULL;
UPDATE products SET image_path='/images/products/group.webp' WHERE title='Пакет из 5 тренировок' AND image_path IS NULL;
UPDATE products SET image_path='/images/products/day.webp' WHERE title='Прокат велосипеда на день' AND image_path IS NULL;
UPDATE products SET image_path='/images/products/weekend.webp' WHERE title='Прокат на выходные' AND image_path IS NULL;
UPDATE products SET image_path='/images/products/workshop.webp' WHERE title='Мастер-класс по обслуживанию' AND image_path IS NULL;
