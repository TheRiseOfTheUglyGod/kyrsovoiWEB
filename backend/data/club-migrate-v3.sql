ALTER TABLE gallery_images ADD COLUMN details TEXT;

UPDATE gallery_images AS photo
SET path = substr(path, 1, length(path) - 4) || '.jpg'
WHERE path GLOB '/images/gallery/gallery[1-8].svg'
  AND NOT EXISTS (
    SELECT 1 FROM gallery_images WHERE path = substr(photo.path, 1, length(photo.path) - 4) || '.jpg'
  );

UPDATE site_images AS image
SET path = substr(path, 1, length(path) - 4) || '.jpg'
WHERE path GLOB '/images/news[1-5].svg'
  AND NOT EXISTS (
    SELECT 1 FROM site_images WHERE path = substr(image.path, 1, length(image.path) - 4) || '.jpg'
  );

WITH captions(path, details) AS (VALUES
    ('/images/gallery/gallery1.jpg', 'Перед началом группового выезда участники согласуют темп и места остановок. У воды по утрам прохладнее, поэтому пригодится лёгкая ветровка.'),
    ('/images/gallery/gallery2.jpg', 'На участках набережной с пешеходами стоит снизить скорость, держать дистанцию и заранее обозначать обгон.'),
    ('/images/gallery/gallery3.jpg', 'На лесной тропе после дождя встречаются скользкие корни и рыхлый грунт. Такие участки удобнее проходить в спокойном темпе.'),
    ('/images/gallery/gallery4.jpg', 'На длинном подъёме лучше заранее переключиться на лёгкую передачу. Место для сбора группы удобно выбрать после вершины.'),
    ('/images/gallery/gallery5.jpg', 'Перед поездкой в мастерской можно проверить давление в шинах и работу тормозов. Отдельно стоит осмотреть цепь и крепление колёс.'),
    ('/images/gallery/gallery6.jpg', 'На ровной площадке удобно тренировать плавное торможение, повороты и подачу сигналов рукой.'),
    ('/images/gallery/gallery7.jpg', 'Остановки у воды подходят для отдыха и проверки самочувствия группы. Велосипеды лучше оставлять вне проезжей части и пешеходной дорожки.'),
    ('/images/gallery/gallery8.jpg', 'После финиша полезно проехать небольшой отрезок в спокойном темпе. Место сбора стоит выбрать так, чтобы оно не мешало тем, кто ещё едет.')
)
UPDATE gallery_images
SET details = (SELECT captions.details FROM captions WHERE captions.path = gallery_images.path)
WHERE path IN (SELECT path FROM captions);
