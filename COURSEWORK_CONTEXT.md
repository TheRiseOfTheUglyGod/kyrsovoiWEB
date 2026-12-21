# Сайт велоклуба · Контекст для защиты курсовой по веб-разработке

Состояние исходников на коммите `0ed5f42`. Пути отсчитываются от каталога с `docker-compose.yml`. Для поиска конкретного листинга используйте имя файла в заголовке четвёртого уровня.

[1. Проект](#project) · [2. Структура](#tree) · [3. Docker](#docker) · [4. Сервер](#server) · [5. SQLite](#sqlite) · [6. Интерфейс](#ui) · [7. Окружение](#config) · [8. Вопросы](#questions) · [Самопроверка](#check)

<a id="project"></a>

## 1. Проект и запуск

**Тема курсовой — разработка сайта велоклуба.** Посетитель находит публикации по словам и категории, читает новости, выбирает веломаршрут по уровню, смотрит фотографии и контакты. Участник оформляет заказы в магазине и отслеживает их статус. Администратор управляет каталогами и заказами. Через редактор администратор может создать, исправить и удалить публикацию. Карточка новости объединяет текст, дату, категорию и необязательную иллюстрацию. У маршрута есть дистанция и место старта. У фотографии есть подпись и подробности.

| Часть | Реализация |
|---|---|
| Интерфейс | React 18, JSX, React Router 6, Redux Toolkit, React Redux, Axios, CSS |
| Сервер | Apache, PHP 8.3 или новее, PDO SQLite. Отдельный процесс Node.js с JSON Server 0.17.4 для чтения новостей по ЛБ7 |
| Данные | SQLite на диске, SQL для схемы и миграций, JSON для исходных публикаций. Изображения хранятся файлами |
| Запуск и сборка | Docker Compose, готовый учебный образ Linux amd64, Vite 5 |

### Запуск с нуля

1. Установить и запустить Docker с Compose. В терминале перейти в корень проекта. Проверить образ командой `docker image inspect mivlgu-webdev:1.0`.
2. Если образа нет, получить у преподавателя архив `mivlgu-webdev.tar` и выполнить `docker load -i mivlgu-webdev.tar`, указав фактический путь. Архив поставляется отдельно. Загрузка из реестра отключена.
3. Выполнить `docker compose up -d` и `docker compose ps`. Открыть [сайт](http://localhost:5173), [проверку PHP](http://localhost:8080/api/ping.php) и [список новостей](http://localhost:3001/news). Проверка PHP сама по себе базу не создаёт. После первого запроса к API клуба появится `backend/data/app.db`.
4. Для диагностики выполнить `docker compose logs --tail=100 web json-server`. Для остановки выполнить `docker compose down`. Файл базы останется на хосте.

**Если 8080 занят**, на остановленном стенде выполнить `docker compose up -d json-server`, затем `docker compose run --rm --no-deps --use-aliases -p 127.0.0.1:5173:5173 web`. Адрес PHP через Vite — [проверка API](http://localhost:5173/api/ping.php). Псевдоним web нужен для связи контейнеров. Остановка — Ctrl+C и `docker compose down`.

<a id="tree"></a>

## 2. Структура проекта

Дерево показывает исходники, конфигурацию и документацию. Каталог фотографий обозначен без содержимого. Рабочие файлы SQLite и настройки входа появляются во время работы и в Git не хранятся.

**Путь — `./` (корень проекта)**

```text
./
├── .gitattributes
├── .gitignore
├── COURSEWORK_CONTEXT.md
├── COURSEWORK_CONTEXT_ADDENDUM.md
├── README.md
├── backend/
│   ├── api/
│   │   ├── auth.php
│   │   ├── cart.php
│   │   ├── categories.php
│   │   ├── gallery.php
│   │   ├── images.php
│   │   ├── news.php
│   │   ├── notes.php
│   │   ├── orders.php
│   │   ├── photo.php
│   │   ├── ping.php
│   │   ├── products.php
│   │   ├── routes.php
│   │   └── sections.php
│   ├── club-auth.php
│   ├── club-catalog.php
│   ├── club-db.php
│   ├── club-http.php
│   ├── club-shop.php
│   ├── composer.json
│   ├── config.php
│   ├── data/
│   │   ├── .htaccess
│   │   ├── club-catalog-schema.sql
│   │   ├── club-catalog-seed.sql
│   │   ├── club-migrate-v2.sql
│   │   ├── club-migrate-v3.sql
│   │   ├── club-migrate-v4.sql
│   │   ├── club-migrate-v5.sql
│   │   ├── club-schema.sql
│   │   ├── club-seed.sql
│   │   └── news.json
│   ├── db.php
│   ├── index.php
│   ├── info.php
│   └── update.php
├── docker-compose.yml
├── docker/
│   ├── apache.conf
│   ├── entrypoint.sh
│   ├── php.ini
│   └── supervisord.conf
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── public/
│   │   └── images/
│   │       ├── gallery/
│   │       └── products/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── app/
│   │   │   └── store.js
│   │   ├── components/
│   │   │   ├── AdminPage.jsx
│   │   │   ├── CartPage.jsx
│   │   │   ├── GalleryPage.jsx
│   │   │   ├── HomePage.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── LoadStatus.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── NewsCard.jsx
│   │   │   ├── NewsDetail.jsx
│   │   │   ├── NewsEditor.jsx
│   │   │   ├── NewsList.jsx
│   │   │   ├── OrdersPage.jsx
│   │   │   ├── RouteDetail.jsx
│   │   │   ├── RoutesPage.jsx
│   │   │   ├── SectionPage.jsx
│   │   │   └── ShopPage.jsx
│   │   ├── config.js
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   │   └── authSlice.js
│   │   │   ├── cart/
│   │   │   │   └── cartSlice.js
│   │   │   ├── categories/
│   │   │   │   └── categoriesSlice.js
│   │   │   ├── gallery/
│   │   │   │   └── gallerySlice.js
│   │   │   ├── news/
│   │   │   │   ├── newsSlice.js
│   │   │   │   └── useNewsLoad.js
│   │   │   ├── orders/
│   │   │   │   └── ordersSlice.js
│   │   │   ├── routes/
│   │   │   │   └── routesSlice.js
│   │   │   └── shop/
│   │   │       └── productsSlice.js
│   │   ├── main.jsx
│   │   ├── styles.css
│   │   └── utils.js
│   └── vite.config.js
├── json-server/
│   ├── db.json
│   ├── package.json
│   └── server.cjs
├── scripts/
│   ├── load-image.ps1
│   └── load-image.sh
└── Защита.md
```

| Каталог | Назначение |
|---|---|
| Корень | Compose, правила Git, README, сценарий защиты и пояснительная записка Word |
| `frontend/` | HTML, точка входа React, страницы, срезы Redux, стили, конфигурация Vite и статические изображения |
| `backend/` | PHP-обработчики, подключение PDO, HTTP-функции, учебный SQL-клиент и диагностика |
| `db/` | В проекте отсутствует. Схема, миграции, начальные данные и рабочая БД находятся в `backend/data/` |
| `json-server/` | Адаптер чтения новостей и исходный набор для независимого запуска |
| `docker/` | Сценарий запуска и настройки процессов учебного образа |
| `scripts/` | Загрузка образа из локального архива в Windows и Linux |

<a id="docker"></a>

## 3. Docker и хранение данных

**Dockerfile в проекте отсутствует.** Оба сервиса используют готовый образ `mivlgu-webdev:1.0`. Compose не пересобирает его. Файлы из `docker/` описывают окружение стенда. Сам каталог не монтируется, поэтому редактирование его копии на хосте не меняет конфигурацию работающего образа.

| Сервис | Адреса и взаимодействие |
|---|---|
| `web` | Supervisor запускает Apache на 80 и Vite на 5173. На хосте им соответствуют 8080 и 5173. Vite направляет `/api` в Apache внутри web и снимает префикс `/news-data` перед отправкой в JSON Server |
| `json-server` | Порт 3001 опубликован на loopback. Контейнер распаковывает зависимости из `/bundle` в `/app`, запускает Node.js и обращается к `http://web/api/news.php` по имени сервиса |

**SQLite.** Привязка каталога `./backend` к `/var/www/html` означает, что `/var/www/html/data/app.db` внутри web и `./backend/data/app.db` снаружи — один файл. Именованный том `frontend_node_modules` хранит зависимости фронтенда. Отдельный том SQLite в проекте отсутствует. JSON Server получает данные по HTTP и не открывает файл базы.

### Описание сервисов и конфигурация образа

#### `docker-compose.yml`

```yaml
# Образ загружается из файла: docker load -i mivlgu-webdev.tar
name: mivlgu-webdev

services:
  web:
    image: mivlgu-webdev:1.0
    pull_policy: never
    container_name: mivlgu-webdev
    platform: linux/amd64
    ports:
      - "5173:5173"
      - "8080:80"
    volumes:
      - ./backend:/var/www/html
      - ./frontend:/var/www/frontend
      - frontend_node_modules:/var/www/frontend/node_modules
    environment:
      TZ: Europe/Moscow
    restart: unless-stopped

  json-server:
    image: mivlgu-webdev:1.0
    pull_policy: never
    platform: linux/amd64
    working_dir: /app
    entrypoint: ["/bin/sh", "-ec"]
    command:
      - |
        tar -xzf /bundle/dependencies.tgz -C /app
        cp /bundle/server.cjs /bundle/db.json /app/
        exec node /app/server.cjs
    environment:
      NEWS_SOURCE: http://web/api/news.php
    ports:
      - "127.0.0.1:3001:3001"
    volumes:
      - ./json-server:/bundle:ro
    restart: unless-stopped

volumes:
  frontend_node_modules:
```

#### `docker/apache.conf`

```ini
<Directory /var/www/html>
    Options Indexes FollowSymLinks
    AllowOverride All
    Require all granted
</Directory>
```

#### `docker/entrypoint.sh`

```bash
#!/bin/bash
set -euo pipefail

CACHE="/opt/node_modules_cache"
DEST="/var/www/frontend/node_modules"

mkdir -p /var/www/html/data /var/www/frontend
chmod 777 /var/www/html/data || true

if [ -d "${CACHE}/node_modules" ]; then
  CACHE="${CACHE}/node_modules"
fi

if [ -d "$CACHE" ] && [ ! -x "${DEST}/.bin/vite" ]; then
  echo "Восстанавливаю node_modules из образа (офлайн)..."
  rm -rf "$DEST"
  cp -a "$CACHE" "$DEST"
fi

exec "$@"
```

#### `docker/php.ini`

```ini
display_errors = On
display_startup_errors = On
error_reporting = E_ALL
log_errors = On
html_errors = On
date.timezone = Europe/Moscow
memory_limit = 256M
upload_max_filesize = 32M
post_max_size = 32M
max_execution_time = 60
```

#### `docker/supervisord.conf`

```ini
[supervisord]
nodaemon=true
user=root
logfile=/dev/null
pidfile=/tmp/supervisord.pid

[program:apache]
command=apache2-foreground
stdout_logfile=/dev/stdout
stdout_logfile_maxbytes=0
stderr_logfile=/dev/stderr
stderr_logfile_maxbytes=0
autorestart=true
priority=10

[program:vite]
command=npm run dev -- --host 0.0.0.0 --port 5173
directory=/var/www/frontend
stdout_logfile=/dev/stdout
stdout_logfile_maxbytes=0
stderr_logfile=/dev/stderr
stderr_logfile_maxbytes=0
autorestart=true
priority=20
```

<a id="server"></a>

## 4. Бэкенд

В PHP роль контроллера выполняет файл по адресу запроса. Apache запускает его напрямую. Обработчик передаёт SQL через PDO и возвращает JSON. Отдельный MVC-фреймворк в проекте отсутствует. Слои моделей и репозиториев представлены функциями и SQL внутри модулей. `backend/index.php` выводит стартовую страницу стенда. У Node.js своя точка входа `json-server/server.cjs`.

### HTTP-маршруты

Адреса PHP даны относительно `http://localhost:8080`. Каждому пути `/api/имя.php` соответствует файл `backend/api/имя.php`. Обозначение `:id` означает идентификатор записи.

| Метод | Путь | Результат | Обработчик |
|---|---|---|---|
| GET | `/api/news.php` | Список от новых к старым, затем по убыванию id | `club_read_news` |
| GET | `/api/news.php?id=:id` | Одна публикация или 404 | `club_query_id`, `club_read_news` |
| POST | `/api/news.php` | Создание, ответ 201 с записью и заголовком Location | `club_news_fields`, `club_save_news` |
| PUT | `/api/news.php?id=:id` | Замена полей, ответ 200 с записью | `club_news_fields`, `club_save_news` |
| DELETE | `/api/news.php?id=:id` | Удаление, возвращается id или ошибка 404 | `club_delete_news` |
| GET | `/api/categories.php` | Все id, названия, области и коды | callback `club_api` в categories.php |
| GET | `/api/routes.php`, `/api/routes.php?id=:id` | Список по id или один маршрут | `club_catalog` в routes.php, `club_query_id` |
| GET | `/api/gallery.php` | Массив фотографий с путями и описаниями | `club_catalog` в gallery.php |
| GET | `/api/images.php` | Иллюстрации для редактора | `club_read_images` |
| GET | `/api/sections.php` | Упорядоченное меню | `club_read_sections` |
| GET | `/api/sections.php?include=content` | Все разделы с блоками и картинками | `club_read_sections`, `club_section_content` |
| GET | `/api/sections.php?slug=about` | Один раздел по коду, например about | те же функции, slug имеет приоритет |
| OPTIONS | Модули клуба с club_api | 204, допустимые методы в Allow | `club_api` |
| GET | `/api/ping.php` | Версия PHP и время, без проверки метода | верхний уровень ping.php |
| GET | `/api/notes.php` | Учебные заметки по убыванию id | ветка GET, `respond` |
| POST | `/api/notes.php` | Запись поля text, ответ 201 с id | `json_input`, `respond` |
| DELETE | `/api/notes.php?id=:id` | Количество удалённых заметок | ветка DELETE, `respond` |
| OPTIONS | `/api/notes.php` | 204 и заголовки CORS | начало notes.php |
| GET | `/`, `/index.php` | Ссылки на инструменты стенда | backend/index.php |
| GET | `/info.php` | Параметры PHP | `phpinfo` |
| GET | `/update.php` | Применение недостающих миграций | `club_pdo` |
| GET | `/db.php` | Форма входа, таблицы и строки по параметрам mode и table | `list_tables`, `table_info`, вывод db.php |
| POST | `/db.php` | Настройка, вход, выход и смена учётных данных | setup_auth, login, logout, change_auth |
| POST | `/db.php` | Таблицы и столбцы | create_table, drop_table, add_column, drop_column |
| POST | `/db.php` | Строки и SQL-консоль | insert_row, delete_row, run_sql |

Для index.php, info.php и update.php указан обычный способ вызова. Явной проверки метода в этих скриптах нет. У JSON Server свой адрес `http://localhost:3001`.

| Метод | Путь | Обработчик и результат |
|---|---|---|
| GET | `/news` | `server.use` в server.cjs и `jsonServer.router(data)` возвращают список |
| GET | `/news/:id` | Тот же роутер выбирает запись из полученного набора |
| OPTIONS | `/news`, `/news/:id` | Стандартная обработка CORS в `jsonServer.defaults` |

### Валидация и обработка ошибок

Общая обёртка `club_api` играет роль middleware. Она устанавливает тип JSON и запрет кэширования, проверяет метод, вызывает callback и переводит `ClubApiError` в HTTP-ответ. Непредвиденная ошибка даёт 500 с общим сообщением. Учебные заметки используют собственную обработку и могут вернуть текст исключения. JSON Server работает в режиме чтения. При сбое получения списка от PHP, включая тайм-аут в 5 секунд, он отвечает 502.

Для POST и PUT новости нужен объект JSON до 65 536 байт. Неверный тип содержимого даёт 415, превышение лимита — 413, повреждённый JSON — 400. Проверки полей дают 422. После trim обязательны title до 160 символов, shortText до 500, fullText до 8000 и существующая дата YYYY-MM-DD. Для categoryId допустима существующая категория с областью news или NULL. Старое поле category принимается как код при отсутствии categoryId. imageId допускает null или ссылку на существующую иллюстрацию. Значения SQL передаются через параметры.

### Вход и границы доступа

Публичная регистрация отсутствует. При миграции v4 клуб получает две учебные записи. Для проверки используйте admin / admin123 и user / user123. В users хранятся хеши PASSWORD_DEFAULT. Вход на сайт и вход в учебный SQL-клиент независимы.

### Авторизация и права на запись

1. App при монтировании вызывает GET /api/auth.php. Ответ содержит user со свойствами id, login, role или null.
2. LoginPage отправляет login и password через POST. PHP проверяет password_verify, обновляет идентификатор сессии и записывает только user_id. Cookie VELOCLUBSID имеет HttpOnly, SameSite=Lax и Path=/. Если стандартный каталог сессий недоступен для записи, используется временная папка. Запросы Axios идут через Vite с того же адреса сайта.
3. club_current_user заново читает пользователя из SQLite. club_require_user возвращает 401 гостю, club_require_admin возвращает 403 вошедшему без роли admin. Защита действует и при прямом вызове PHP. AdminOnly в React отвечает за экран доступа.
4. DELETE завершает сессию. Клиент очищает auth, cart и orders. При повторном входе App получает сохранённую корзину владельца.

Пути указаны относительно /api/. Все обработчики используют club_api. Для POST и PUT используется объект JSON, кроме загрузки снимка в галерею. Клиент получает имена полей в camelCase. При неверном формате возможны 400 и 415, при нарушении правил полей — 422, для неизвестной записи — 404. OPTIONS возвращает 204, неподдерживаемый метод — 405.

| Путь | Методы | Право и результат |
|---|---|---|
| auth.php | GET, POST, DELETE | Проверка сессии, вход по login/password и выход. GET возвращает user или null |
| news.php, routes.php, gallery.php, products.php | GET | Публичный список. Новости и маршруты поддерживают ?id= |
| Те же четыре пути | POST, PUT ?id=, DELETE ?id= | Только admin. Создание 201, изменение 200, удаление возвращает id |
| cart.php | GET, POST, PUT, DELETE ?productId= | Вошедший пользователь, только своя корзина. POST прибавляет quantity, PUT устанавливает значение. Ответ содержит items и total |
| orders.php | GET, POST | Собственные заказы по убыванию id, создание из корзины с кодом 201. Пустая корзина даёт 422 |
| orders.php?all=1 | GET | Только admin. Все заказы с login |
| orders.php?id= | PUT, DELETE | Только admin. Изменение status или каскадное удаление |

Гостю защищённые методы возвращают 401, роли user административные методы возвращают 403. Контроль роли выполняется в PHP. Администратор управляет заказами, чужие корзины ему через API не выдаются.

### Корзина и оформление заказа

- ShopPage отправляет POST /api/cart.php с productId и quantity. SQLite суммирует повторные добавления через ON CONFLICT. Лимит 99 относится к сумме в строке. PUT задаёт точное количество. DELETE получает productId в URL. Все операции ограничены владельцем из сессии.
- club_cart возвращает items с productId, title, price, quantity, subtotal, imagePath и общий total. Селектор selectCartCount складывает количества. Три шлема по 3500 ₽ и одно джерси за 2800 ₽ дают две строки, четыре единицы и 13 300 ₽.
- CartPage отправляет POST /api/orders.php с пустым объектом. club_checkout после BEGIN IMMEDIATE читает текущие цены, создаёт orders и order_items и очищает корзину. Ошибка вызывает ROLLBACK. Повторный запрос с пустой корзиной получает 422. Успешный ответ 201 содержит заказ и его позиции. Реальная оплата отсутствует.
- При удалении товара корзина обновляется каскадно. В истории сохраняются цена, название и количество. Пользователь видит свои заказы, администратор может запросить все, изменить статус и удалить заказ.

### Вход в SQL-клиент

Свой вход есть у SQL-клиента `db.php`. При настройке `mivlgu_auth_save` сохраняет имя и хеш пароля в локальном `backend/data/db-auth.json`. Файл имеет приоритет над пустыми по умолчанию константами. Проверка выполняется через `mivlgu_auth_verify`. PHP хранит имя в `$_SESSION['db_user']`, при выходе удаляет его. Этот механизм не шифрует SQLite. Ветка setup_auth не проверяет на сервере, выполнена ли уже настройка. Публиковать SQL-клиент и диагностику в открытом доступе опасно.

### Подключение, HTTP и обработчики

#### `backend/api/auth.php`

```php
<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/club-auth.php';

club_api(['GET', 'POST', 'DELETE'], static function (string $method): never {
    club_session_start();
    if ($method === 'GET') club_json_response(['user' => club_current_user()]);
    if ($method === 'DELETE') {
        $_SESSION = [];
        session_destroy();
        setcookie(session_name(), '', ['expires' => 1, 'path' => '/', 'httponly' => true, 'samesite' => 'Lax']);
        club_json_response(['ok' => true]);
    }
    $input = club_json_input();
    if (!is_string($input['login'] ?? null) || !is_string($input['password'] ?? null)) {
        throw new ClubApiError(422, 'Введите логин и пароль');
    }
    $row = club_query('SELECT id, password_hash FROM users WHERE login = ?', [trim($input['login'])])->fetch(PDO::FETCH_ASSOC);
    if (!$row || !password_verify($input['password'], $row['password_hash'])) {
        throw new ClubApiError(401, 'Неверный логин или пароль');
    }
    session_regenerate_id(true);
    $_SESSION = ['user_id' => $row['id']];
    club_json_response(['user' => club_current_user()]);
});
```

#### `backend/api/cart.php`

```php
<?php
declare(strict_types=1);
require_once dirname(__DIR__) . '/club-shop.php';

club_api(['GET','POST','PUT','DELETE'], static function (string $method): never {
    $userId = club_require_user()['id'];
    if ($method === 'GET') club_json_response(club_cart($userId));
    $input = $method === 'DELETE' ? [] : club_json_input();
    $id = $method === 'DELETE'
        ? filter_var($_GET['productId'] ?? null, FILTER_VALIDATE_INT)
        : ($input['productId'] ?? null);
    if (!is_int($id) || $id < 1) throw new ClubApiError(422, 'Укажите товар');
    $qty = $input['quantity'] ?? null;
    if ($method !== 'DELETE' && (!is_int($qty) || $qty < 1 || $qty > 99)) {
        throw new ClubApiError(422, 'Количество от 1 до 99');
    }
    club_json_response(club_transaction(static function () use ($method, $userId, $id, $qty): array {
        if ($method === 'POST') {
            if (!club_query('SELECT id FROM products WHERE id=?', [$id])->fetchColumn()) {
                throw new ClubApiError(404, 'Товар не найден');
            }
            $stmt = club_query('INSERT INTO cart_items(user_id, product_id, quantity) VALUES (?,?,?)
                ON CONFLICT(user_id, product_id) DO UPDATE SET quantity=quantity+excluded.quantity
                WHERE quantity+excluded.quantity<=99', [$userId, $id, $qty]);
            if (!$stmt->rowCount()) throw new ClubApiError(422, 'Максимум 99 единиц товара');
        } else {
            $stmt = $method === 'DELETE'
                ? club_query('DELETE FROM cart_items WHERE user_id=? AND product_id=?', [$userId, $id])
                : club_query('UPDATE cart_items SET quantity=? WHERE user_id=? AND product_id=?', [$qty, $userId, $id]);
            if (!$stmt->rowCount()) throw new ClubApiError(404, 'Товар отсутствует в корзине');
        }
        return club_cart($userId);
    }));
});
```

#### `backend/api/orders.php`

```php
<?php
declare(strict_types=1);
require_once dirname(__DIR__) . '/club-shop.php';

club_api(['GET','POST','PUT','DELETE'], static function (string $method): never {
    $user = club_require_user();
    if ($method === 'GET') {
        $all = ($_GET['all'] ?? '') === '1';
        if ($all) club_require_admin();
        club_json_response(club_orders($all ? null : $user['id']));
    }
    if ($method === 'POST') club_json_response(club_checkout($user['id']), 201);
    club_require_admin();
    $id = club_query_id();
    if ($method === 'DELETE') {
        if (!club_query('DELETE FROM orders WHERE id=?', [$id])->rowCount()) {
            throw new ClubApiError(404, 'Заказ не найден');
        }
        club_json_response(['id' => $id]);
    }
    $status = club_json_input()['status'] ?? null;
    if (!in_array($status, ['new','processing','done','cancelled'], true)) {
        throw new ClubApiError(422, 'Недопустимый статус');
    }
    club_query('UPDATE orders SET status=? WHERE id=?', [$status, $id]);
    club_json_response(club_orders(null, $id)[0] ?? throw new ClubApiError(404, 'Заказ не найден'));
});
```

#### `backend/api/photo.php`

```php
<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/club-http.php';
require_once dirname(__DIR__) . '/club-db.php';

// Отдаём только проверенные растровые изображения, без доступа к файлам по пути.
club_api(['GET'], static function (): never {
    $token = $_GET['key'] ?? '';
    if (!is_string($token) || !preg_match('/^[a-f0-9]{32}$/D', $token)) {
        throw new ClubApiError(404, 'Фотография не найдена');
    }
    $photo = club_query('SELECT mime, content FROM gallery_files WHERE token=?', [$token])->fetch(PDO::FETCH_ASSOC);
    if (!$photo) throw new ClubApiError(404, 'Фотография не найдена');
    header('Content-Type: ' . $photo['mime']);
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: private, max-age=3600');
    echo $photo['content'];
    exit;
});
```

#### `backend/api/products.php`

```php
<?php
declare(strict_types=1);
require_once dirname(__DIR__) . '/club-catalog.php';

club_catalog('products', 'id, title, description, price, kind, image_path AS imagePath',
    static function (array $input): array {
        if (!in_array($input['kind'] ?? null, ['equipment','training','rental'], true)) {
            throw new ClubApiError(422, 'Выберите тип товара');
        }
        $fields = [
            'title' => club_text($input, 'title', 160),
            'description' => club_text($input, 'description', 2000),
            'price' => club_positive($input['price'] ?? null),
            'kind' => $input['kind'],
            'image_path' => club_image_path(club_text($input, 'imagePath', 255, true)),
        ];
        if ($_SERVER['REQUEST_METHOD'] === 'POST') $fields['created_at'] = date('c');
        return $fields;
    });
```

#### `backend/club-auth.php`

```php
<?php
declare(strict_types=1);

require_once __DIR__ . '/club-http.php';
require_once __DIR__ . '/club-db.php';

// Сессия сайта независима от учебного SQL-клиента.
function club_session_start(): void
{
    if (session_status() === PHP_SESSION_NONE) {
        session_name('VELOCLUBSID');
        session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax', 'path' => '/']);
        if (!is_dir(session_save_path()) || !is_writable(session_save_path())) {
            session_save_path(sys_get_temp_dir());
        }
        if (!session_start()) {
            throw new RuntimeException('Сессия недоступна');
        }
    }
}

// Роль всегда читаем из базы, даже если пользователь уже вошёл.
function club_current_user(): ?array
{
    club_session_start();
    if (!isset($_SESSION['user_id'])) return null;
    $user = club_query('SELECT id, login, role FROM users WHERE id = ?', [$_SESSION['user_id']])->fetch(PDO::FETCH_ASSOC);
    if (!$user) $_SESSION = [];
    return $user ?: null;
}

function club_require_user(): array
{
    return club_current_user() ?? throw new ClubApiError(401, 'Требуется вход');
}

function club_require_admin(): array
{
    $user = club_require_user();
    if ($user['role'] !== 'admin') throw new ClubApiError(403, 'Недостаточно прав');
    return $user;
}
```

#### `backend/club-catalog.php`

```php
<?php
declare(strict_types=1);

require_once __DIR__ . '/club-auth.php';

function club_text(array $input, string $key, int $limit, bool $optional = false): ?string
{
    $value = $input[$key] ?? null;
    if ($optional && ($value === null || (is_string($value) && trim($value) === ''))) return null;
    if (!is_string($value) || trim($value) === '' || str_contains($value, "\0")
        || preg_match_all('/./us', trim($value)) > $limit) {
        throw new ClubApiError(422, "Поле $key должно содержать от 1 до $limit символов");
    }
    return trim($value);
}

// Ссылки используются также в href полноразмерной фотографии.
function club_image_path(?string $path): ?string
{
    if ($path !== null && !preg_match('~^(?:/(?!/)|https?://)[^\s\\\\]+$~iu', $path)) {
        throw new ClubApiError(422, 'Укажите путь от корня сайта или адрес http/https');
    }
    return $path;
}

function club_positive(mixed $value): float
{
    if ((!is_int($value) && !is_float($value)) || !is_finite($value) || $value <= 0) {
        throw new ClubApiError(422, 'Ожидается положительное число');
    }
    return (float) $value;
}

function club_category(array $input, string $scope): int
{
    $id = $input['categoryId'] ?? null;
    if (!is_int($id) || !club_query('SELECT id FROM categories WHERE id=? AND scope=?', [$id, $scope])->fetchColumn()) {
        throw new ClubApiError(422, 'Выберите категорию этого раздела');
    }
    return $id;
}

// Имена таблиц и полей задаются только обработчиками, все значения передаются отдельно.
function club_catalog(string $table, string $columns, callable $validate): never
{
    club_api(['GET','POST','PUT','DELETE'], static function (string $method) use ($table, $columns, $validate): never {
        $select = "SELECT $columns FROM $table";
        if ($method === 'GET' && ($table !== 'club_routes' || !isset($_GET['id']))) {
            club_json_response(club_query("$select ORDER BY id")->fetchAll(PDO::FETCH_ASSOC));
        }
        if ($method !== 'GET') club_require_admin();
        $id = $method === 'POST' ? null : club_query_id();
        if ($method === 'DELETE') {
            if (!club_query("DELETE FROM $table WHERE id=?", [$id])->rowCount()) {
                throw new ClubApiError(404, 'Запись не найдена');
            }
            club_json_response(['id' => $id]);
        }
        if ($method !== 'GET') {
            $fields = $validate(club_json_input());
            $keys = array_keys($fields);
            try {
                if ($method === 'POST') {
                    $names = implode(', ', $keys);
                    $marks = implode(', ', array_fill(0, count($keys), '?'));
                    club_query("INSERT INTO $table ($names) VALUES ($marks)", array_values($fields));
                    $id = (int) club_pdo()->lastInsertId();
                } else {
                    $assign = implode('=?, ', $keys) . '=?';
                    club_query("UPDATE $table SET $assign WHERE id=?", [...array_values($fields), $id]);
                }
            } catch (PDOException $e) {
                if ($e->getCode() !== '23000') throw $e;
                throw new ClubApiError(422, $table === 'gallery_images' ? 'Путь уже используется' : 'Проверьте значения полей');
            }
        }
        $row = club_query("$select WHERE id=?", [$id])->fetch(PDO::FETCH_ASSOC);
        if (!$row) throw new ClubApiError(404, $table === 'club_routes' ? 'Маршрут не найден' : 'Запись не найдена');
        club_json_response($row, $method === 'POST' ? 201 : 200);
    });
}
```

#### `backend/club-shop.php`

```php
<?php
declare(strict_types=1);
require_once __DIR__ . '/club-auth.php';

// Сначала резервируем запись, чтобы два запроса не оформили одну корзину.
function club_transaction(callable $work): array
{
    $pdo = club_pdo();
    $pdo->exec('BEGIN IMMEDIATE');
    try {
        $result = $work();
        $pdo->exec('COMMIT');
        return $result;
    } catch (Throwable $e) {
        $pdo->exec('ROLLBACK');
        throw $e;
    }
}

function club_cart(int $userId): array
{
    $items = club_query('SELECT p.id AS productId, p.title, p.price, c.quantity,
        ROUND(p.price*c.quantity,2) AS subtotal, p.image_path AS imagePath
        FROM cart_items c JOIN products p ON p.id=c.product_id WHERE c.user_id=? ORDER BY c.id',
        [$userId])->fetchAll(PDO::FETCH_ASSOC);
    return ['items' => $items, 'total' => round(array_sum(array_column($items, 'subtotal')), 2)];
}

// Загружаем заказы и позиции одним запросом, сохраняя порядок строк.
function club_orders(?int $owner, ?int $id = null): array
{
    $sql = 'SELECT o.id, o.status, o.created_at AS createdAt, o.total, u.login,
        i.product_id AS productId, i.title, i.price, i.quantity, ROUND(i.price*i.quantity,2) AS subtotal
        FROM orders o JOIN users u ON o.user_id=u.id JOIN order_items i ON i.order_id=o.id';
    $params = [];
    if ($id !== null) {
        $sql .= ' WHERE o.id=?';
        $params[] = $id;
    } elseif ($owner !== null) {
        $sql .= ' WHERE o.user_id=?';
        $params[] = $owner;
    }
    $orders = [];
    foreach (club_query($sql . ' ORDER BY o.id DESC, i.id', $params) as $row) {
        $key = $row['id'];
        if (!isset($orders[$key])) {
            $orders[$key] = ['id' => $key, 'status' => $row['status'], 'createdAt' => $row['createdAt'],
                'total' => $row['total'], 'items' => []];
            if ($owner === null) $orders[$key]['login'] = $row['login'];
        }
        $orders[$key]['items'][] = array_intersect_key($row, array_flip(['productId','title','price','quantity','subtotal']));
    }
    return array_values($orders);
}

function club_checkout(int $userId): array
{
    return club_transaction(static function () use ($userId): array {
        $cart = club_cart($userId);
        if (!$cart['items']) throw new ClubApiError(422, 'Корзина пуста');
        club_query("INSERT INTO orders(user_id,status,total,created_at) VALUES (?,'new',?,?)",
            [$userId, $cart['total'], date('c')]);
        $id = (int) club_pdo()->lastInsertId();
        // Цена и название останутся в истории даже после удаления товара.
        club_query('INSERT INTO order_items(order_id,product_id,title,price,quantity)
            SELECT ?, p.id, p.title, p.price, c.quantity FROM cart_items c
            JOIN products p ON p.id=c.product_id WHERE c.user_id=? ORDER BY c.id', [$id, $userId]);
        club_query('DELETE FROM cart_items WHERE user_id=?', [$userId]);
        return club_orders($userId, $id)[0];
    });
}
```

В `config.php` находится также DDL таблицы notes, в `club-db.php` — создание club_migrations и импорт новостей. Полный текст этих файлов приведён один раз здесь.

#### `backend/club-db.php`

```php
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
```

#### `backend/club-http.php`

```php
<?php
declare(strict_types=1);

final class ClubApiError extends RuntimeException
{
    public function __construct(public readonly int $status, string $message)
    {
        parent::__construct($message);
    }
}

/** Отправляет клиенту JSON и завершает обработку запроса. */
function club_json_response(array $payload, int $status = 200): never
{
    $json = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
    http_response_code($status);
    echo $json;
    exit;
}

/** Направляет HTTP-запрос обработчику и преобразует ошибки в ответы JSON. */
function club_api(array $methods, callable $handler): never
{
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($method === 'OPTIONS' || !in_array($method, $methods, true)) {
        header('Allow: ' . implode(', ', [...$methods, 'OPTIONS']));
        if ($method === 'OPTIONS') {
            http_response_code(204);
            exit;
        }
        club_json_response(['error' => 'Метод не поддерживается'], 405);
    }

    try {
        $handler($method);
    } catch (ClubApiError $exception) {
        club_json_response(['error' => $exception->getMessage()], $exception->status);
    } catch (Throwable $exception) {
        error_log((string) $exception);
        club_json_response(['error' => 'Не удалось обработать запрос'], 500);
    }
    exit;
}

/** Читает тело запроса и проверяет, что получен JSON-объект. */
function club_json_input(): array
{
    $contentType = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
    if ($contentType !== 'application/json') {
        throw new ClubApiError(415, 'Ожидается Content-Type: application/json');
    }

    $body = file_get_contents('php://input', false, null, 0, 65537);
    if ($body === false) {
        throw new ClubApiError(400, 'Не удалось прочитать тело запроса');
    }
    if (strlen($body) > 65536) {
        throw new ClubApiError(413, 'Слишком большой запрос');
    }

    try {
        $payload = json_decode($body, false, 32, JSON_THROW_ON_ERROR);
    } catch (JsonException) {
        throw new ClubApiError(400, 'Некорректный JSON');
    }
    if (!$payload instanceof stdClass) {
        throw new ClubApiError(400, 'Ожидается JSON-объект');
    }
    return (array) $payload;
}

/** Проверяет идентификатор, полученный из параметра id в адресе. */
function club_query_id(): int
{
    $value = $_GET['id'] ?? null;
    if (!is_string($value) || !preg_match('/\A[1-9][0-9]*\z/', $value)) {
        throw new ClubApiError(422, 'Укажите положительный целый id');
    }
    $id = filter_var($value, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if ($id === false) {
        throw new ClubApiError(422, 'Идентификатор выходит за допустимый диапазон');
    }
    return $id;
}
```

#### `backend/config.php`

```php
<?php
declare(strict_types=1);

/**
 * Учебная база данных.
 *
 * SQLite: один файл, сервера нет. Логин и пароль защищают клиент
 * http://localhost:8080/db.php (как в phpMyAdmin), а не сам файл .db.
 *
 * Начальные значения можно задать здесь. Если студенты зададут доступы
 * в клиенте, они сохранятся в data/db-auth.json и будут важнее этих констант.
 */
const DB_DRIVER = 'sqlite';
const DB_FILE = __DIR__ . '/data/app.db';
const DB_DSN = 'sqlite:' . DB_FILE;
const DB_USER = '';
const DB_PASSWORD = '';
const DB_NAME = 'app.db';
const DB_AUTH_FILE = __DIR__ . '/data/db-auth.json';

function mivlgu_pdo(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $dir = dirname(DB_FILE);
    if (!is_dir($dir) && !mkdir($dir, 0777, true) && !is_dir($dir)) {
        throw new RuntimeException('Не удалось создать каталог data');
    }

    $pdo = new PDO(DB_DSN, '', '');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->exec('PRAGMA busy_timeout = 5000');
    $pdo->exec('PRAGMA foreign_keys = ON');
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS notes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            text TEXT NOT NULL,
            created_at TEXT NOT NULL
        )'
    );

    return $pdo;
}

function mivlgu_auth_load(): array
{
    if (is_file(DB_AUTH_FILE)) {
        $data = json_decode((string) file_get_contents(DB_AUTH_FILE), true);
        if (is_array($data) && isset($data['user'], $data['password_hash'])) {
            return [
                'user' => (string) $data['user'],
                'password_hash' => (string) $data['password_hash'],
                'source' => 'file',
            ];
        }
    }

    if (DB_USER !== '') {
        return [
            'user' => DB_USER,
            'password_hash' => '',
            'source' => 'config',
        ];
    }

    return ['user' => '', 'password_hash' => '', 'source' => 'none'];
}

function mivlgu_auth_configured(): bool
{
    return mivlgu_auth_load()['user'] !== '';
}

function mivlgu_auth_save(string $user, string $password): void
{
    $user = trim($user);
    if ($user === '' || $password === '') {
        throw new InvalidArgumentException('Логин и пароль не должны быть пустыми');
    }

    $dir = dirname(DB_AUTH_FILE);
    if (!is_dir($dir) && !mkdir($dir, 0777, true) && !is_dir($dir)) {
        throw new RuntimeException('Не удалось сохранить доступы');
    }

    $payload = json_encode([
        'user' => $user,
        'password_hash' => password_hash($password, PASSWORD_DEFAULT),
    ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    if ($payload === false || file_put_contents(DB_AUTH_FILE, $payload) === false) {
        throw new RuntimeException('Не удалось записать файл доступов');
    }
}

function mivlgu_auth_verify(string $user, string $password): bool
{
    $auth = mivlgu_auth_load();
    if ($auth['user'] === '') {
        return false;
    }
    if (!hash_equals($auth['user'], $user)) {
        return false;
    }
    if ($auth['source'] === 'config') {
        return hash_equals(DB_PASSWORD, $password);
    }
    return password_verify($password, $auth['password_hash']);
}

function mivlgu_logged_in(): bool
{
    return isset($_SESSION['db_user']) && is_string($_SESSION['db_user']) && $_SESSION['db_user'] !== '';
}
```

#### `backend/api/categories.php`

```php
<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/club-http.php';
require_once dirname(__DIR__) . '/club-db.php';

// Возвращает категории всех разделов из базы.
club_api(['GET'], static function (): never {
    $rows = club_pdo()->query('SELECT id, name, scope, code FROM categories ORDER BY id');
    club_json_response($rows->fetchAll(PDO::FETCH_ASSOC));
});
```

#### `backend/api/gallery.php`

```php
<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/club-catalog.php';

const CLUB_GALLERY_COLUMNS = 'id, title, path, description, details, category_id AS categoryId';

function club_gallery_fields(array $input): array
{
    return [
        'title' => club_text($input, 'title', 160),
        'category_id' => club_category($input, 'gallery'),
        'path' => club_image_path(club_text($input, 'path', 255)),
        'description' => club_text($input, 'description', 2000),
        'details' => club_text($input, 'details', 4000, true),
    ];
}

// Проверяем содержимое на сервере, не доверяем имени и расширению файла.
function club_gallery_upload(): array
{
    $file = $_FILES['photo'] ?? [];
    if (($file['error'] ?? null) !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) {
        throw new ClubApiError(422, 'Выберите фотографию размером до 8 МБ');
    }
    if ($file['size'] > 8 * 1024 * 1024) throw new ClubApiError(422, 'Размер фотографии превышает 8 МБ');
    $tmp = $file['tmp_name'];
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($tmp);
    $info = @getimagesize($tmp);
    if (!$info || !in_array($mime, ['image/jpeg', 'image/png', 'image/webp'], true) || $info['mime'] !== $mime) {
        throw new ClubApiError(422, 'Поддерживаются JPEG, PNG и WebP');
    }
    if ($info[0] * $info[1] > 24000000 || max($info[0], $info[1]) > 12000) {
        throw new ClubApiError(422, 'Слишком большое разрешение фотографии (до 24 Мп и 12 000 пикселей по стороне)');
    }
    $content = file_get_contents($tmp);
    // В учебном образе GD не декодирует WebP. Для него проверяем длину контейнера RIFF.
    $valid = $mime === 'image/webp'
        ? unpack('V', substr($content, 4, 4))[1] + 8 === strlen($content)
        : (bool) @imagecreatefromstring($content);
    if (!$valid) throw new ClubApiError(422, 'Не удалось прочитать фотографию');
    return [$mime, $content];
}

// PHP разбирает multipart в POST. При замене передаём id в строке запроса.
if ($_SERVER['REQUEST_METHOD'] === 'POST' && str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'multipart/form-data')) {
    club_api(['POST'], static function (): never {
        club_require_admin();
        $id = isset($_GET['id']) ? club_query_id() : null;
        [$mime, $content] = club_gallery_upload();
        $token = bin2hex(random_bytes(16));
        $fields = club_gallery_fields([
            ...$_POST,
            'categoryId' => filter_var($_POST['categoryId'] ?? null, FILTER_VALIDATE_INT),
            'path' => '/api/photo.php?key=' . $token,
        ]);
        $pdo = club_pdo();
        $pdo->beginTransaction();
        try {
            if ($id === null) {
                club_query('INSERT INTO gallery_images(title, category_id, path, description, details)
                    VALUES (:title, :category_id, :path, :description, :details)', $fields);
                $id = (int) $pdo->lastInsertId();
            } else {
                $updated = club_query('UPDATE gallery_images SET title=:title, category_id=:category_id,
                    path=:path, description=:description, details=:details WHERE id=:id', [...$fields, 'id' => $id]);
                if (!$updated->rowCount()) throw new ClubApiError(404, 'Фотография не найдена');
            }
            $stmt = $pdo->prepare('INSERT INTO gallery_files(gallery_id, token, mime, content) VALUES (?,?,?,?)
                ON CONFLICT(gallery_id) DO UPDATE SET token=excluded.token, mime=excluded.mime, content=excluded.content');
            $stmt->bindValue(1, $id, PDO::PARAM_INT);
            $stmt->bindValue(2, $token);
            $stmt->bindValue(3, $mime);
            $stmt->bindValue(4, $content, PDO::PARAM_LOB);
            $stmt->execute();
            $row = club_query('SELECT ' . CLUB_GALLERY_COLUMNS . ' FROM gallery_images WHERE id=?', [$id])->fetch(PDO::FETCH_ASSOC);
            $pdo->commit();
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }
        club_json_response($row, isset($_GET['id']) ? 200 : 201);
    });
}

// Сохраняем прежний JSON API, в том числе редактирование текста без замены снимка.
club_catalog('gallery_images', CLUB_GALLERY_COLUMNS, 'club_gallery_fields');
```

#### `backend/api/images.php`

```php
<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/club-http.php';
require_once dirname(__DIR__) . '/club-db.php';

/** Загружает список локальных иллюстраций для выбора в редакторе. */
function club_read_images(PDO $pdo): array
{
    return $pdo->query('SELECT id, path, alt_text AS altText FROM site_images ORDER BY id')->fetchAll(PDO::FETCH_ASSOC);
}

club_api(['GET'], static function (string $method): never {
    club_json_response(club_read_images(club_pdo()));
});
```

#### `backend/api/news.php`

```php
<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/club-auth.php';
require_once dirname(__DIR__) . '/club-db.php';

const CLUB_NEWS_SELECT = "
    SELECT n.id, n.title, n.news_date AS date, c.code AS category, n.category_id AS categoryId, n.image_id AS imageId,
           i.path AS image, i.alt_text AS imageAlt, n.short_text AS shortText,
           n.full_text AS fullText
    FROM club_news n
    JOIN site_sections s ON s.id = n.section_id
    JOIN categories c ON c.id = n.category_id
    LEFT JOIN site_images i ON i.id = n.image_id
    WHERE s.slug = 'news'
";

/** Читает список новостей или одну запись по id из SQLite. */
function club_read_news(PDO $pdo, ?int $id = null): array
{
    if ($id === null) {
        return $pdo->query(CLUB_NEWS_SELECT . ' ORDER BY n.news_date DESC, n.id DESC')->fetchAll(PDO::FETCH_ASSOC);
    }

    $query = $pdo->prepare(CLUB_NEWS_SELECT . ' AND n.id = :id');
    $query->execute(['id' => $id]);
    $row = $query->fetch(PDO::FETCH_ASSOC);
    if ($row === false) {
        throw new ClubApiError(404, 'Новость не найдена');
    }
    return $row;
}

/** Проверяет, что текстовое поле содержит допустимое число символов. */
function club_news_text(array $input, string $key, string $label, int $limit): string
{
    $value = $input[$key] ?? null;
    if (!is_string($value)) {
        throw new ClubApiError(422, $label . ' — обязательное текстовое поле');
    }
    $value = trim($value);
    if ($value === '' || str_contains($value, "\0") || preg_match_all('/./us', $value) > $limit) {
        throw new ClubApiError(422, $label . ' — от 1 до ' . $limit . ' символов');
    }
    return $value;
}

/** Проверяет поля новости и наличие выбранного изображения в SQLite. */
function club_news_fields(PDO $pdo, array $input): array
{
    $title = club_news_text($input, 'title', 'Заголовок', 160);
    $shortText = club_news_text($input, 'shortText', 'Краткий текст', 500);
    $fullText = club_news_text($input, 'fullText', 'Полный текст', 8000);
    $date = club_news_text($input, 'date', 'Дата', 10);
    if (!preg_match('/\A([0-9]{4})-([0-9]{2})-([0-9]{2})\z/', $date, $parts)
        || !checkdate((int) $parts[2], (int) $parts[3], (int) $parts[1])) {
        throw new ClubApiError(422, 'Укажите существующую дату в формате YYYY-MM-DD');
    }

    $categoryId = $input['categoryId'] ?? null;
    $legacyCode = $input['category'] ?? null;
    if (is_int($categoryId) && $categoryId > 0) {
        $categoryQuery = $pdo->prepare("SELECT id FROM categories WHERE id = :value AND (scope = 'news' OR scope IS NULL)");
        $categoryQuery->execute(['value' => $categoryId]);
    } elseif (!array_key_exists('categoryId', $input) && is_string($legacyCode)) {
        $categoryQuery = $pdo->prepare("SELECT id FROM categories WHERE scope = 'news' AND code = :value");
        $categoryQuery->execute(['value' => $legacyCode]);
    } else {
        throw new ClubApiError(422, 'Выберите допустимую категорию');
    }
    $categoryId = $categoryQuery->fetchColumn();
    if ($categoryId === false) {
        throw new ClubApiError(422, 'Выберите допустимую категорию');
    }

    $imageId = $input['imageId'] ?? null;
    if ($imageId !== null) {
        if (!is_int($imageId) || $imageId < 1) {
            throw new ClubApiError(422, 'Укажите идентификатор изображения или null');
        }
        $query = $pdo->prepare('SELECT 1 FROM site_images WHERE id = :id');
        $query->execute(['id' => $imageId]);
        if ($query->fetchColumn() === false) {
            throw new ClubApiError(422, 'Выбранное изображение не найдено');
        }
    }

    return compact('title', 'shortText', 'fullText', 'date', 'categoryId', 'imageId');
}

/** Сохраняет новость и возвращает запись из той же транзакции. */
function club_save_news(PDO $pdo, array $fields, ?int $id): array
{
    $pdo->beginTransaction();
    try {
        if ($id === null) {
            $query = $pdo->prepare(
                "INSERT INTO club_news (section_id, image_id, title, news_date, category_id, short_text, full_text)
                 VALUES ((SELECT id FROM site_sections WHERE slug = 'news'),
                         :imageId, :title, :date, :categoryId, :shortText, :fullText)"
            );
            $query->execute($fields);
            $id = (int) $pdo->lastInsertId();
        } else {
            $query = $pdo->prepare(
                "UPDATE club_news SET image_id = :imageId, title = :title, news_date = :date,
                     category_id = :categoryId, short_text = :shortText, full_text = :fullText
                 WHERE id = :id AND section_id = (SELECT id FROM site_sections WHERE slug = 'news')"
            );
            $query->execute([...$fields, 'id' => $id]);
        }

        $row = club_read_news($pdo, $id);
        $pdo->commit();
        return $row;
    } catch (Throwable $exception) {
        $pdo->rollBack();
        throw $exception;
    }
}

/** Удаляет запись по id и сообщает, существовала ли она. */
function club_delete_news(PDO $pdo, int $id): void
{
    $query = $pdo->prepare(
        "DELETE FROM club_news
         WHERE id = :id AND section_id = (SELECT id FROM site_sections WHERE slug = 'news')"
    );
    $query->execute(['id' => $id]);
    if ($query->rowCount() === 0) {
        throw new ClubApiError(404, 'Новость не найдена');
    }
}

// Выбирает операцию с новостями по методу HTTP.
club_api(['GET', 'POST', 'PUT', 'DELETE'], static function (string $method): never {
    if ($method !== 'GET') club_require_admin();
    $pdo = club_pdo();
    if ($method === 'GET') {
        $id = array_key_exists('id', $_GET) ? club_query_id() : null;
        club_json_response(club_read_news($pdo, $id));
    }
    if ($method === 'DELETE') {
        $id = club_query_id();
        club_delete_news($pdo, $id);
        club_json_response(['id' => $id]);
    }

    $id = $method === 'PUT' ? club_query_id() : null;
    $fields = club_news_fields($pdo, club_json_input());
    $saved = club_save_news($pdo, $fields, $id);
    if ($method === 'POST') {
        header('Location: /api/news.php?id=' . $saved['id']);
    }
    club_json_response($saved, $method === 'POST' ? 201 : 200);
});
```

#### `backend/api/notes.php`

```php
<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/config.php';

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

function json_input(): array
{
    $raw = file_get_contents('php://input') ?: '';
    if ($raw === '') {
        return [];
    }
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

function respond(array $payload, int $code = 200): void
{
    http_response_code($code);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

try {
    $pdo = mivlgu_pdo();
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($method === 'GET') {
        $notes = $pdo->query('SELECT id, text, created_at FROM notes ORDER BY id DESC')->fetchAll(PDO::FETCH_ASSOC);
        respond(['ok' => true, 'notes' => $notes]);
    }

    if ($method === 'POST') {
        $text = trim((string) (json_input()['text'] ?? ''));
        if ($text === '') {
            respond(['ok' => false, 'error' => 'Текст заметки пустой'], 422);
        }
        $stmt = $pdo->prepare('INSERT INTO notes (text, created_at) VALUES (:text, :created_at)');
        $stmt->execute([
            ':text' => $text,
            ':created_at' => date('c'),
        ]);
        respond(['ok' => true, 'id' => (int) $pdo->lastInsertId()], 201);
    }

    if ($method === 'DELETE') {
        $id = (int) ($_GET['id'] ?? 0);
        if ($id <= 0) {
            respond(['ok' => false, 'error' => 'Не указан id'], 422);
        }
        $stmt = $pdo->prepare('DELETE FROM notes WHERE id = :id');
        $stmt->execute([':id' => $id]);
        respond(['ok' => true, 'deleted' => $stmt->rowCount()]);
    }

    respond(['ok' => false, 'error' => 'Метод не поддерживается'], 405);
} catch (Throwable $e) {
    respond(['ok' => false, 'error' => $e->getMessage()], 500);
}
```

#### `backend/api/ping.php`

```php
<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

echo json_encode([
    'ok' => true,
    'message' => 'PHP API работает',
    'php' => PHP_VERSION,
    'time' => date('c'),
], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
```

#### `backend/api/routes.php`

```php
<?php
declare(strict_types=1);
require_once dirname(__DIR__) . '/club-catalog.php';

club_catalog('club_routes', 'id, title, category_id AS categoryId, distance_km AS distanceKm,
    start_point AS startPoint, description, details', static fn(array $input): array => [
    'title' => club_text($input, 'title', 160),
    'category_id' => club_category($input, 'routes'),
    'distance_km' => club_positive($input['distanceKm'] ?? null),
    'start_point' => club_text($input, 'startPoint', 255),
    'description' => club_text($input, 'description', 4000),
    'details' => club_text($input, 'details', 8000),
]);
```

#### `backend/api/sections.php`

```php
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
```

#### `json-server/server.cjs`

```js
const jsonServer = require('json-server')
const seed = require('./db.json')

const server = jsonServer.create()
const source = process.env.NEWS_SOURCE

server.use(jsonServer.defaults({ readOnly: true }))

// На учебном стенде JSON Server читает свежую копию новостей из SQLite через PHP.
server.use(async (req, res, next) => {
  if (!/^\/news(?:\/[^/]+)?\/?$/.test(req.path)) return res.sendStatus(404)
  try {
    let data = seed
    if (source) {
      const response = await fetch(source, { signal: AbortSignal.timeout(5000) })
      if (!response.ok) throw new Error('PHP returned ' + response.status)
      const news = await response.json()
      if (!Array.isArray(news)) throw new Error('Expected a list of news')
      data = { news }
    }
    jsonServer.router(data)(req, res, next)
  } catch (error) {
    console.error(error.message)
    res.status(502).json({ error: 'Не удалось получить новости из базы.' })
  }
})

server.listen(3001, '0.0.0.0')
```

### Учебные страницы и запуск миграций

#### `backend/db.php`

```php
<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

function h(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function ident(string $name): string
{
    if (!preg_match('/^[A-Za-z_][A-Za-z0-9_]*$/', $name)) {
        throw new InvalidArgumentException('Имя может содержать только латинские буквы, цифры и символ _');
    }
    return '"' . $name . '"';
}

function column_types(): array
{
    return ['INTEGER', 'TEXT', 'CHAR', 'VARCHAR', 'REAL', 'NUMERIC', 'BLOB'];
}

function sql_type(string $type, string $length = ''): string
{
    $type = strtoupper(trim($type));
    if (!in_array($type, column_types(), true)) {
        throw new InvalidArgumentException('Недопустимый тип столбца');
    }
    if ($type === 'CHAR' || $type === 'VARCHAR') {
        $length = trim($length);
        if ($length === '') {
            $length = $type === 'CHAR' ? '1' : '255';
        }
        if (!preg_match('/^[1-9][0-9]{0,4}$/', $length)) {
            throw new InvalidArgumentException('Длина CHAR/VARCHAR — целое число от 1 до 99999');
        }
        return $type . '(' . $length . ')';
    }
    return $type;
}

function type_options(string $selected = 'TEXT'): string
{
    $html = '';
    foreach (column_types() as $t) {
        $sel = strtoupper($selected) === $t ? ' selected' : '';
        $html .= '<option value="' . $t . '"' . $sel . '>' . $t . '</option>';
    }
    return $html;
}

function is_read_sql(string $sql): bool
{
    return (bool) preg_match('/^\s*(SELECT|PRAGMA|EXPLAIN|WITH|SHOW)\b/i', $sql);
}

function list_tables(PDO $pdo): array
{
    return $pdo->query(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
    )->fetchAll(PDO::FETCH_COLUMN);
}

function table_info(PDO $pdo, string $table): array
{
    return $pdo->query('PRAGMA table_info(' . ident($table) . ')')->fetchAll(PDO::FETCH_ASSOC);
}

function redirect(string $url): never
{
    header('Location: ' . $url);
    exit;
}

function is_int_pk(array $col): bool
{
    return (int) $col['pk'] > 0 && strtoupper((string) $col['type']) === 'INTEGER';
}

session_start();

$error = '';
$ok = (string) ($_GET['ok'] ?? '');
$mode = (string) ($_GET['mode'] ?? '');
$action = (string) ($_POST['action'] ?? '');
$table = (string) ($_GET['table'] ?? $_POST['table'] ?? '');
$sql = trim((string) ($_POST['sql'] ?? 'SELECT * FROM notes LIMIT 100'));
$resultRows = null;
$resultColumns = [];
$affected = null;
$tables = [];
$columns = [];
$rows = [];
$authError = '';

if ($table !== '' && !preg_match('/^[A-Za-z_][A-Za-z0-9_]*$/', $table)) {
    $table = '';
}

try {
    if ($action === 'logout') {
        unset($_SESSION['db_user']);
        redirect('db.php?ok=' . urlencode('Вы вышли'));
    }

    if ($action === 'setup_auth') {
        $password = (string) ($_POST['password'] ?? '');
        $repeat = (string) ($_POST['password_repeat'] ?? '');
        if ($password !== $repeat) {
            throw new InvalidArgumentException('Пароль и повтор не совпадают');
        }
        mivlgu_auth_save((string) ($_POST['username'] ?? ''), $password);
        $_SESSION['db_user'] = trim((string) ($_POST['username'] ?? ''));
        redirect('db.php?ok=' . urlencode('Логин и пароль сохранены'));
    }

    if ($action === 'login') {
        $user = trim((string) ($_POST['username'] ?? ''));
        $password = (string) ($_POST['password'] ?? '');
        if (!mivlgu_auth_verify($user, $password)) {
            throw new InvalidArgumentException('Неверный логин или пароль');
        }
        $_SESSION['db_user'] = $user;
        redirect('db.php?ok=' . urlencode('Вход выполнен'));
    }

    if ($action === 'change_auth') {
        if (!mivlgu_logged_in()) {
            throw new InvalidArgumentException('Сначала войдите');
        }
        $current = (string) ($_POST['current_password'] ?? '');
        if (!mivlgu_auth_verify((string) $_SESSION['db_user'], $current)) {
            throw new InvalidArgumentException('Текущий пароль неверный');
        }
        $password = (string) ($_POST['password'] ?? '');
        $repeat = (string) ($_POST['password_repeat'] ?? '');
        if ($password !== $repeat) {
            throw new InvalidArgumentException('Новый пароль и повтор не совпадают');
        }
        $newUser = trim((string) ($_POST['username'] ?? ''));
        mivlgu_auth_save($newUser, $password);
        $_SESSION['db_user'] = $newUser;
        redirect('db.php?ok=' . urlencode('Логин и пароль обновлены'));
    }
} catch (Throwable $e) {
    $authError = $e->getMessage();
}

try {
    $pdo = mivlgu_pdo();

    if ($_SERVER['REQUEST_METHOD'] === 'POST' && mivlgu_logged_in() && !in_array($action, ['login', 'setup_auth', 'logout', 'change_auth'], true)) {
        if ($action === 'create_table') {
            $name = trim((string) ($_POST['new_table'] ?? ''));
            $colDefs = [];
            $pkCols = [];
            foreach ((array) ($_POST['cols'] ?? []) as $col) {
                $colName = trim((string) ($col['name'] ?? ''));
                if ($colName === '') {
                    continue;
                }
                $type = sql_type((string) ($col['type'] ?? 'TEXT'), (string) ($col['length'] ?? ''));
                $piece = ident($colName) . ' ' . $type;
                if (!empty($col['pk']) && $type === 'INTEGER') {
                    $piece .= ' PRIMARY KEY AUTOINCREMENT';
                } elseif (!empty($col['pk'])) {
                    $pkCols[] = ident($colName);
                }
                if (!empty($col['notnull']) && empty($col['pk'])) {
                    $piece .= ' NOT NULL';
                }
                $colDefs[] = $piece;
            }
            if ($name === '' || $colDefs === []) {
                throw new InvalidArgumentException('Укажите имя таблицы и хотя бы один столбец');
            }
            if ($pkCols !== []) {
                $colDefs[] = 'PRIMARY KEY (' . implode(', ', $pkCols) . ')';
            }
            $pdo->exec('CREATE TABLE ' . ident($name) . ' (' . implode(', ', $colDefs) . ')');
            redirect('db.php?table=' . urlencode($name) . '&ok=' . urlencode('Таблица создана'));
        }

        if ($action === 'drop_table' && $table !== '') {
            $pdo->exec('DROP TABLE ' . ident($table));
            redirect('db.php?ok=' . urlencode('Таблица удалена'));
        }

        if ($action === 'add_column' && $table !== '') {
            $colName = trim((string) ($_POST['col_name'] ?? ''));
            $type = sql_type((string) ($_POST['col_type'] ?? 'TEXT'), (string) ($_POST['col_length'] ?? ''));
            $default = trim((string) ($_POST['col_default'] ?? ''));
            $notNull = !empty($_POST['col_notnull']);
            $sqlAdd = 'ALTER TABLE ' . ident($table) . ' ADD COLUMN ' . ident($colName) . ' ' . $type;
            if ($default !== '') {
                $sqlAdd .= ' DEFAULT ' . $pdo->quote($default);
            } elseif ($notNull) {
                $sqlAdd .= " DEFAULT ''";
            }
            if ($notNull) {
                $sqlAdd .= ' NOT NULL';
            }
            $pdo->exec($sqlAdd);
            redirect('db.php?table=' . urlencode($table) . '&ok=' . urlencode('Столбец добавлен'));
        }

        if ($action === 'drop_column' && $table !== '') {
            $colName = trim((string) ($_POST['col_name'] ?? ''));
            $pdo->exec('ALTER TABLE ' . ident($table) . ' DROP COLUMN ' . ident($colName));
            redirect('db.php?table=' . urlencode($table) . '&ok=' . urlencode('Столбец удалён'));
        }

        if ($action === 'insert_row' && $table !== '') {
            $info = table_info($pdo, $table);
            $names = [];
            $placeholders = [];
            $values = [];
            foreach ($info as $col) {
                $colName = (string) $col['name'];
                $raw = (string) (($_POST['row'][$colName] ?? ''));
                if (is_int_pk($col) && $raw === '') {
                    continue;
                }
                $names[] = ident($colName);
                $placeholders[] = '?';
                $values[] = $raw === '' ? null : $raw;
            }
            if ($names === []) {
                throw new InvalidArgumentException('Нечего вставлять: заполните поля');
            }
            $stmt = $pdo->prepare(
                'INSERT INTO ' . ident($table) . ' (' . implode(', ', $names) . ') VALUES (' . implode(', ', $placeholders) . ')'
            );
            $stmt->execute($values);
            redirect('db.php?table=' . urlencode($table) . '&ok=' . urlencode('Запись добавлена'));
        }

        if ($action === 'delete_row' && $table !== '') {
            $rowid = (int) ($_POST['rowid'] ?? 0);
            $pdo->prepare('DELETE FROM ' . ident($table) . ' WHERE rowid = ?')->execute([$rowid]);
            redirect('db.php?table=' . urlencode($table) . '&ok=' . urlencode('Запись удалена'));
        }

        if ($action === 'run_sql') {
            if ($sql === '') {
                throw new InvalidArgumentException('Пустой SQL');
            }
            if (is_read_sql($sql)) {
                $stmt = $pdo->query($sql);
                $resultRows = $stmt->fetchAll(PDO::FETCH_ASSOC);
                $resultColumns = $resultRows !== [] ? array_keys($resultRows[0]) : [];
            } else {
                $affected = $pdo->exec($sql);
                $tables = list_tables($pdo);
                if ($table !== '' && in_array($table, $tables, true)) {
                    redirect('db.php?table=' . urlencode($table) . '&ok=' . urlencode('SQL выполнен'));
                }
                redirect('db.php?ok=' . urlencode('SQL выполнен, затронуто строк: ' . (int) $affected));
            }
        }
    }

    if (mivlgu_logged_in()) {
        $tables = list_tables($pdo);
        if ($table !== '') {
            $columns = table_info($pdo, $table);
            $rows = $pdo->query('SELECT rowid AS "__rowid__", * FROM ' . ident($table) . ' LIMIT 200')->fetchAll(PDO::FETCH_ASSOC);
        }
    }
} catch (Throwable $e) {
    $error = $e->getMessage();
    try {
        if (mivlgu_logged_in()) {
            $tables = isset($pdo) ? list_tables($pdo) : [];
            if ($table !== '' && isset($pdo)) {
                $columns = table_info($pdo, $table);
                $rows = $pdo->query('SELECT rowid AS "__rowid__", * FROM ' . ident($table) . ' LIMIT 200')->fetchAll(PDO::FETCH_ASSOC);
            }
        }
    } catch (Throwable) {
        $tables = $tables ?? [];
    }
}

$colSlots = $_POST['cols'] ?? [
    ['name' => 'id', 'type' => 'INTEGER', 'pk' => '1', 'notnull' => ''],
    ['name' => '', 'type' => 'TEXT', 'pk' => '', 'notnull' => ''],
    ['name' => '', 'type' => 'TEXT', 'pk' => '', 'notnull' => ''],
];
?>
<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Клиент БД · МИВлГУ</title>
  <style>
    :root { color: #122033; font-family: "Segoe UI", system-ui, sans-serif; }
    body { margin: 0; background: #eef3f8; }
    a { color: #1f5fa8; text-decoration: none; }
    a:hover { text-decoration: underline; }
    code { background: #e7eef6; padding: 1px 6px; border-radius: 6px; }
    .wrap { max-width: 1180px; margin: 0 auto; padding: 24px 20px 72px; }
    .hero h1 { margin: 6px 0 8px; }
    .muted { color: #4a5b70; }
    .grid { display: grid; grid-template-columns: 230px 1fr; gap: 16px; }
    .card { background: #fff; border: 1px solid #d7e1ec; border-radius: 16px; padding: 16px 18px; margin-bottom: 16px; }
    .access { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 8px 16px; }
    .access div { margin: 0; }
    .access dt { color: #6b7c90; font-size: 0.82rem; }
    .access dd { margin: 2px 0 0; font-weight: 650; }
    nav ul { list-style: none; padding: 0; margin: 0; }
    nav li { margin: 0 0 6px; }
    nav a.active { font-weight: 700; }
    input, select, textarea {
      width: 100%; font: inherit; border: 1px solid #c5d3e2; border-radius: 10px; padding: 8px 10px; box-sizing: border-box;
    }
    textarea { min-height: 90px; font: 14px/1.4 ui-monospace, monospace; }
    button, .btn {
      border: 0; border-radius: 10px; background: #1f5fa8; color: #fff; padding: 8px 14px; font: inherit; cursor: pointer;
      display: inline-block;
    }
    .danger { background: #9a3b3b; }
    .ghost { background: #e7eef6; color: #122033; }
    .row { display: flex; gap: 8px; align-items: end; flex-wrap: wrap; margin-bottom: 8px; }
    .row > * { flex: 1; min-width: 120px; }
    .row > .len { flex: 0 0 88px; min-width: 88px; }
    .row label { display: block; font-size: 0.82rem; color: #6b7c90; margin-bottom: 4px; }
    .check { flex: 0 0 auto; min-width: 0; padding-bottom: 8px; }
    .check label { color: #122033; font-size: 0.9rem; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border-bottom: 1px solid #edf2f7; text-align: left; padding: 8px 6px; vertical-align: top; font-size: 14px; }
    .error { color: #9a3b3b; }
    .ok { color: #1f6b43; }
    .flash { margin: 0 0 16px; }
    .insert-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 10px; margin-bottom: 12px; }
    h2 { margin-top: 0; }
    h3 { margin: 0 0 12px; font-size: 1.05rem; }
    .toolbar { display: flex; gap: 8px; flex-wrap: wrap; margin: 10px 0 0; }
    .auth-card { max-width: 440px; }
    .field { margin: 0 0 12px; }
    .field label { display: block; font-size: 0.82rem; color: #6b7c90; margin-bottom: 4px; }
    @media (max-width: 800px) { .grid { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <div class="wrap">
    <header class="hero">
      <p class="muted">Учебный клиент базы данных</p>
      <h1>База данных</h1>
      <p class="muted"><a href="/">PHP</a> · <a href="http://localhost:5173">React</a></p>
    </header>

    <?php if ($ok !== ''): ?><p class="ok flash"><?= h($ok) ?></p><?php endif; ?>
    <?php if ($authError !== ''): ?><p class="error flash">Ошибка: <?= h($authError) ?></p><?php endif; ?>

    <?php if (!mivlgu_auth_configured()): ?>
    <section class="card auth-card">
      <h2>Задать логин и пароль</h2>
      <p class="muted">SQLite сам пароль не проверяет. Эти данные нужны, чтобы войти в клиент базы (как в phpMyAdmin).</p>
      <form method="post">
        <input type="hidden" name="action" value="setup_auth">
        <div class="field">
          <label for="username">Логин</label>
          <input id="username" name="username" required autocomplete="username" value="<?= h((string) ($_POST['username'] ?? '')) ?>">
        </div>
        <div class="field">
          <label for="password">Пароль</label>
          <input id="password" name="password" type="password" required autocomplete="new-password">
        </div>
        <div class="field">
          <label for="password_repeat">Повтор пароля</label>
          <input id="password_repeat" name="password_repeat" type="password" required autocomplete="new-password">
        </div>
        <button type="submit">Сохранить и войти</button>
      </form>
    </section>
    <?php elseif (!mivlgu_logged_in()): ?>
    <section class="card auth-card">
      <h2>Вход</h2>
      <p class="muted">Логин задаётся в этом клиенте или в <code>backend/config.php</code>.</p>
      <form method="post">
        <input type="hidden" name="action" value="login">
        <div class="field">
          <label for="username">Логин</label>
          <input id="username" name="username" required autocomplete="username" value="<?= h((string) ($_POST['username'] ?? '')) ?>">
        </div>
        <div class="field">
          <label for="password">Пароль</label>
          <input id="password" name="password" type="password" required autocomplete="current-password">
        </div>
        <button type="submit">Войти</button>
      </form>
    </section>
    <?php else: ?>
    <?php if ($error !== ''): ?><p class="error flash">Ошибка: <?= h($error) ?></p><?php endif; ?>

    <section class="card">
      <h2>Доступы</h2>
      <dl class="access">
        <div><dt>Тип</dt><dd><?= h(DB_DRIVER) ?></dd></div>
        <div><dt>Файл</dt><dd><code>backend/data/app.db</code></dd></div>
        <div><dt>Логин</dt><dd><?= h((string) $_SESSION['db_user']) ?></dd></div>
        <div><dt>Пароль</dt><dd>задан</dd></div>
      </dl>
      <div class="toolbar">
        <button type="button" class="ghost" id="toggle-auth" aria-expanded="false">Сменить логин и пароль</button>
        <form method="post">
          <input type="hidden" name="action" value="logout">
          <button class="ghost" type="submit">Выйти</button>
        </form>
      </div>
      <div id="auth-form" hidden>
        <h3 style="margin-top:18px">Сменить логин и пароль</h3>
        <form method="post">
          <input type="hidden" name="action" value="change_auth">
          <div class="row">
            <div>
              <label>Текущий пароль</label>
              <input name="current_password" type="password" required autocomplete="current-password">
            </div>
            <div>
              <label>Новый логин</label>
              <input name="username" required value="<?= h((string) $_SESSION['db_user']) ?>" autocomplete="username">
            </div>
            <div>
              <label>Новый пароль</label>
              <input name="password" type="password" required autocomplete="new-password">
            </div>
            <div>
              <label>Повтор пароля</label>
              <input name="password_repeat" type="password" required autocomplete="new-password">
            </div>
          </div>
          <button type="submit">Сохранить доступы</button>
        </form>
      </div>
    </section>

    <div class="grid">
      <aside>
        <section class="card">
          <h2>Таблицы</h2>
          <nav>
            <ul>
              <?php foreach ($tables as $name): ?>
                <li>
                  <a class="<?= $name === $table ? 'active' : '' ?>" href="?table=<?= h($name) ?>"><?= h($name) ?></a>
                </li>
              <?php endforeach; ?>
              <?php if (!$tables): ?>
                <li class="muted">Таблиц пока нет</li>
              <?php endif; ?>
            </ul>
          </nav>
          <div class="toolbar">
            <a class="btn" href="?mode=create">Новая таблица</a>
          </div>
        </section>
      </aside>

      <div>
        <?php if ($mode === 'create' || $table === ''): ?>
        <section class="card">
          <h2>Создать таблицу</h2>
          <form method="post" id="create-form">
            <input type="hidden" name="action" value="create_table">
            <p>
              <label class="muted" for="new_table">Имя таблицы</label>
              <input id="new_table" name="new_table" required placeholder="students" value="<?= h((string) ($_POST['new_table'] ?? '')) ?>">
            </p>
            <h3>Столбцы</h3>
            <p class="muted">Типы CHAR и VARCHAR — с длиной (если пусто: CHAR(1), VARCHAR(255)).</p>
            <div id="col-slots">
              <?php foreach (array_values($colSlots) as $i => $col): ?>
                <div class="row">
                  <div>
                    <label>Имя</label>
                    <input name="cols[<?= $i ?>][name]" value="<?= h((string) ($col['name'] ?? '')) ?>">
                  </div>
                  <div>
                    <label>Тип</label>
                    <select name="cols[<?= $i ?>][type]">
                      <?= type_options((string) ($col['type'] ?? 'TEXT')) ?>
                    </select>
                  </div>
                  <div class="len">
                    <label>Длина</label>
                    <input name="cols[<?= $i ?>][length]" inputmode="numeric" placeholder="255" value="<?= h((string) ($col['length'] ?? '')) ?>">
                  </div>
                  <div class="check">
                    <label><input type="checkbox" name="cols[<?= $i ?>][pk]" value="1" <?= !empty($col['pk']) ? 'checked' : '' ?>> PRIMARY KEY</label>
                  </div>
                  <div class="check">
                    <label><input type="checkbox" name="cols[<?= $i ?>][notnull]" value="1" <?= !empty($col['notnull']) ? 'checked' : '' ?>> NOT NULL</label>
                  </div>
                </div>
              <?php endforeach; ?>
            </div>
            <p class="toolbar">
              <button type="button" class="ghost" id="add-col">Ещё столбец</button>
              <button type="submit">Создать таблицу</button>
            </p>
          </form>
        </section>
        <?php endif; ?>

        <?php if ($table !== ''): ?>
        <section class="card">
          <h2>Таблица <code><?= h($table) ?></code></h2>
          <form method="post" onsubmit="return confirm('Удалить таблицу <?= h($table) ?> целиком?')">
            <input type="hidden" name="action" value="drop_table">
            <input type="hidden" name="table" value="<?= h($table) ?>">
            <button class="danger" type="submit">Удалить таблицу</button>
          </form>
        </section>

        <section class="card">
          <h3>Столбцы</h3>
          <table>
            <thead>
              <tr><th>Имя</th><th>Тип</th><th>NULL</th><th>PK</th><th></th></tr>
            </thead>
            <tbody>
              <?php foreach ($columns as $col): ?>
                <tr>
                  <td><?= h((string) $col['name']) ?></td>
                  <td><?= h((string) $col['type']) ?></td>
                  <td><?= ((int) $col['notnull'] === 1) ? 'нет' : 'да' ?></td>
                  <td><?= ((int) $col['pk'] > 0) ? 'да' : '' ?></td>
                  <td>
                    <form method="post" onsubmit="return confirm('Удалить столбец <?= h((string) $col['name']) ?>?')">
                      <input type="hidden" name="action" value="drop_column">
                      <input type="hidden" name="table" value="<?= h($table) ?>">
                      <input type="hidden" name="col_name" value="<?= h((string) $col['name']) ?>">
                      <button class="danger" type="submit">Удалить</button>
                    </form>
                  </td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>

          <h3 style="margin-top:18px">Добавить столбец</h3>
          <form method="post">
            <input type="hidden" name="action" value="add_column">
            <input type="hidden" name="table" value="<?= h($table) ?>">
            <div class="row">
              <div>
                <label>Имя</label>
                <input name="col_name" required placeholder="email">
              </div>
              <div>
                <label>Тип</label>
                <select name="col_type">
                  <?= type_options('TEXT') ?>
                </select>
              </div>
              <div class="len">
                <label>Длина</label>
                <input name="col_length" inputmode="numeric" placeholder="255">
              </div>
              <div>
                <label>DEFAULT</label>
                <input name="col_default" placeholder="необязательно">
              </div>
              <div class="check">
                <label><input type="checkbox" name="col_notnull" value="1"> NOT NULL</label>
              </div>
            </div>
            <button type="submit">Добавить столбец</button>
          </form>
        </section>

        <section class="card">
          <h3>Добавить запись</h3>
          <form method="post">
            <input type="hidden" name="action" value="insert_row">
            <input type="hidden" name="table" value="<?= h($table) ?>">
            <div class="insert-grid">
              <?php foreach ($columns as $col): ?>
                <div>
                  <label><?= h((string) $col['name']) ?> <span class="muted"><?= h((string) $col['type']) ?></span></label>
                  <input name="row[<?= h((string) $col['name']) ?>]" placeholder="<?= is_int_pk($col) ? 'авто, можно пусто' : '' ?>">
                </div>
              <?php endforeach; ?>
            </div>
            <button type="submit">Добавить запись</button>
          </form>
        </section>

        <section class="card">
          <h3>Записи</h3>
          <?php if ($rows === []): ?>
            <p class="muted">В таблице нет строк.</p>
          <?php else: ?>
            <div style="overflow:auto">
              <table>
                <thead>
                  <tr>
                    <?php foreach (array_keys($rows[0]) as $column): ?>
                      <?php if ($column === '__rowid__') continue; ?>
                      <th><?= h($column) ?></th>
                    <?php endforeach; ?>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  <?php foreach ($rows as $row): ?>
                    <tr>
                      <?php foreach ($row as $column => $value): ?>
                        <?php if ($column === '__rowid__') continue; ?>
                        <td><?= h((string) ($value ?? '')) ?></td>
                      <?php endforeach; ?>
                      <td>
                        <form method="post" onsubmit="return confirm('Удалить эту запись?')">
                          <input type="hidden" name="action" value="delete_row">
                          <input type="hidden" name="table" value="<?= h($table) ?>">
                          <input type="hidden" name="rowid" value="<?= h((string) $row['__rowid__']) ?>">
                          <button class="danger" type="submit">Удалить</button>
                        </form>
                      </td>
                    </tr>
                  <?php endforeach; ?>
                </tbody>
              </table>
            </div>
          <?php endif; ?>
        </section>
        <?php endif; ?>

        <section class="card">
          <h3>SQL</h3>
          <form method="post">
            <input type="hidden" name="action" value="run_sql">
            <?php if ($table !== ''): ?>
              <input type="hidden" name="table" value="<?= h($table) ?>">
            <?php endif; ?>
            <textarea name="sql"><?= h($sql) ?></textarea>
            <p><button type="submit">Выполнить</button></p>
          </form>
          <?php if (is_array($resultRows)): ?>
            <p class="muted">Строк: <?= count($resultRows) ?></p>
            <div style="overflow:auto">
              <table>
                <thead>
                  <tr>
                    <?php foreach ($resultColumns as $column): ?>
                      <th><?= h($column) ?></th>
                    <?php endforeach; ?>
                  </tr>
                </thead>
                <tbody>
                  <?php if ($resultRows === []): ?>
                    <tr><td class="muted">Пусто</td></tr>
                  <?php endif; ?>
                  <?php foreach ($resultRows as $row): ?>
                    <tr>
                      <?php foreach ($resultColumns as $column): ?>
                        <td><?= h((string) ($row[$column] ?? '')) ?></td>
                      <?php endforeach; ?>
                    </tr>
                  <?php endforeach; ?>
                </tbody>
              </table>
            </div>
          <?php endif; ?>
        </section>
      </div>
    </div>
    <?php endif; ?>
  </div>
  <script>
    (function () {
      var toggle = document.getElementById("toggle-auth");
      var form = document.getElementById("auth-form");
      if (toggle && form) {
        var open = <?= $action === 'change_auth' && $authError !== '' ? 'true' : 'false' ?>;
        function setOpen(next) {
          form.hidden = !next;
          toggle.setAttribute("aria-expanded", next ? "true" : "false");
          toggle.textContent = next ? "Скрыть форму" : "Сменить логин и пароль";
        }
        setOpen(open);
        toggle.addEventListener("click", function () {
          setOpen(form.hidden);
        });
      }

      var slots = document.getElementById("col-slots");
      var button = document.getElementById("add-col");
      if (!slots || !button) return;
      button.addEventListener("click", function () {
        var i = slots.children.length;
        var row = document.createElement("div");
        row.className = "row";
        row.innerHTML =
          '<div><label>Имя</label><input name="cols[' + i + '][name]"></div>' +
          '<div><label>Тип</label><select name="cols[' + i + '][type]"><?= type_options('TEXT') ?></select></div>' +
          '<div class="len"><label>Длина</label><input name="cols[' + i + '][length]" inputmode="numeric" placeholder="255"></div>' +
          '<div class="check"><label><input type="checkbox" name="cols[' + i + '][pk]" value="1"> PRIMARY KEY</label></div>' +
          '<div class="check"><label><input type="checkbox" name="cols[' + i + '][notnull]" value="1"> NOT NULL</label></div>';
        slots.appendChild(row);
      });
    })();
  </script>
</body>
</html>
```

#### `backend/index.php`

```php
<?php
header('Content-Type: text/html; charset=utf-8');
?>
<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <title>PHP API · МИВлГУ</title>
  <style>
    body { font-family: "Segoe UI", system-ui, sans-serif; max-width: 720px; margin: 48px auto; color: #122033; }
    a { color: #1f5fa8; }
    code { background: #e7eef6; padding: 2px 6px; border-radius: 6px; }
  </style>
</head>
<body>
  <h1>PHP <?= PHP_VERSION ?></h1>
  <p>Это бэкенд учебного стенда. Интерфейс React: <a href="http://localhost:5173">http://localhost:5173</a></p>
  <ul>
    <li><a href="/db.php">/db.php</a> — клиент базы (как phpMyAdmin)</li>
    <li><a href="/api/ping.php">/api/ping.php</a> — проверка API</li>
    <li><a href="/api/notes.php">/api/notes.php</a> — заметки в SQLite</li>
    <li><a href="/info.php">/info.php</a> — phpinfo()</li>
  </ul>
  <p>Код этого файла: <code>backend/index.php</code></p>
</body>
</html>
```

#### `backend/info.php`

```php
<?php
phpinfo();
```

#### `backend/update.php`

```php
<?php
require_once __DIR__ . '/club-db.php';

club_pdo();

echo "Успех! Картинки в базе обновлены.";
```

<a id="sqlite"></a>

## 5. SQLite

### Инициализация

1. `mivlgu_pdo` открывает файл из DB_FILE, включает внешние ключи, выставляет ожидание блокировки 5000 мс и создаёт notes. Объект PDO повторно используется в пределах запроса.
2. `club_pdo` читает максимальную версию из club_migrations. При версии от 5 сразу возвращает подключение. Иначе получает блокировку записи через BEGIN IMMEDIATE и повторяет проверку.
3. Для новой базы выполняются club-catalog-schema.sql, club-schema.sql, club-seed.sql и club-catalog-seed.sql. Если club_news пуста, `club_import_news` переносит записи из news.json, сопоставляя коды категорий и пути картинок.
4. Для версии 1 миграция v2 переносит публикации в таблицу с category_id, сохраняет идентификаторы и счётчик AUTOINCREMENT. Для новой базы используется сразу актуальная структура новостей. Версия 2 регистрируется в обоих случаях.
5. Миграция v3 добавляет details в галерею и обновляет известные пути иллюстраций. Версия 3 записывается в той же транзакции. При исключении выполняется ROLLBACK. Повторный запуск приложения безопасен благодаря проверке версий. Самостоятельно повторять ALTER TABLE из v3 нельзя.

6. Версия 4 добавляет учётные записи, товары, корзины, заказы и раздел shop. Версия 5 добавляет gallery_files и назначает изображения исходным товарам с пустым image_path.

### Таблицы и связи

| Таблица | Первичный ключ | Связи и ограничения |
|---|---|---|
| site_sections | id | Уникальный slug, заголовок и порядок |
| section_texts | id | section_id → site_sections с каскадным удалением, пара section_id и block_key уникальна |
| site_images | id | Уникальный путь и альтернативный текст |
| section_images | section_id + image_id | Связь многие ко многим, обе ссылки с каскадным удалением |
| categories | id | Обязательное имя, уникальная пара scope и code, оба поля допускают NULL |
| club_news | id AUTOINCREMENT | Раздел с RESTRICT, категория обязательна, при удалении картинки image_id становится NULL |
| club_routes | id | Ссылка на категорию, distance_km строго больше нуля |
| gallery_images | id | Ссылка на категорию, уникальный путь, необязательное поле details после v3 |
| club_migrations | version | Применённые версии, CREATE TABLE в backend/club-db.php |
| notes | id AUTOINCREMENT | Текст и время создания, CREATE TABLE в backend/config.php |

[Миграция](backend/data/club-migrate-v4.sql) выполняется в [club_pdo](backend/club-db.php) после v3. При чистой установке регистрируются версии 2, 3, 4. Для готовой версии 3 выполняется только v4. Демо-аккаунты создаёт club_seed_users при пустой users. Все новые id — INTEGER PRIMARY KEY AUTOINCREMENT.

| Таблица | Поля кроме id | Ограничения |
|---|---|---|
| users | login, password_hash, role, created_at | Уникальный login, admin или user |
| products | title, description, price, kind, image_path, created_at | Цена положительная, equipment / training / rental, путь необязателен |
| cart_items | user_id, product_id, quantity | Пара уникальна, оба FK с CASCADE, количество 1–99 на уровне API |
| orders | user_id, status, total, created_at | FK RESTRICT, сумма от нуля, new / processing / done / cancelled |
| order_items | order_id, product_id, title, price, quantity | FK заказа CASCADE, FK товара SET NULL, количество больше нуля |

В site_sections добавлен shop с порядком 45. В версии 5 для восьми начальных позиций с пустым image_path подключены изображения из [каталога фотографий](frontend/public/images/products/). Их виды ограничены схемой. Категории новостей, галереи и маршрутов по-прежнему загружаются из categories.

### Галерея и фотографии товаров

[Миграция v5](backend/data/club-migrate-v5.sql) выполняется в [club-db.php](backend/club-db.php) после v4. Новая таблица gallery_files содержит gallery_id (PK, FK с ON DELETE CASCADE), token (UNIQUE), mime и content (BLOB). Статические снимки остаются в public. Содержимое загруженных файлов сохраняется вместе с базой.

[AdminPage](frontend/src/components/AdminPage.jsx) передаёт файл через POST [gallery.php](backend/api/gallery.php) в формате multipart/form-data. Для замены используется ?id=. Изменение только описания выполняется прежним PUT JSON. Запись разрешена администратору. Публичный GET [photo.php](backend/api/photo.php)?key= возвращает байты фотографии. Допускаются JPEG, PNG и WebP до 8 МБ и 24 Мп, не более 12 000 пикселей по стороне.

В Chrome проверены добавление WebP, редактирование текста, замена на JPEG, открытие снимка и каскадное удаление. При загрузке гостем получен 401, участником 403, при передаче текстового файла администратором 422.

### Примеры SQL в работающих обработчиках

В листинге `backend/api/news.php` запрос CLUB_NEWS_SELECT соединяет публикации с разделами и категориями через JOIN, а изображения через LEFT JOIN. Поэтому новость без картинки остаётся в выдаче. Индекс club_news_section_date соответствует сортировке внутри раздела. В `backend/api/sections.php` запрос `club_section_content` получает подпись из таблицы связей и путь из site_images. Ниже три точных запроса из приведённых PHP-файлов.

**Запрос из `backend/api/categories.php`**

```sql
SELECT id, name, scope, code FROM categories ORDER BY id
```

**Запрос из `backend/api/gallery.php`**

```sql
SELECT id, title, path, description, details, category_id AS categoryId FROM gallery_images ORDER BY id
```

**Запрос из `backend/api/images.php`**

```sql
SELECT id, path, alt_text AS altText FROM site_images ORDER BY id
```

### Полные схемы, начальные данные, миграции и правила доступа

#### `backend/data/club-migrate-v4.sql`

```sql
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
```

#### `backend/data/club-migrate-v5.sql`

```sql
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
```

#### `backend/data/club-catalog-schema.sql`

```sql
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
```

#### `backend/data/club-schema.sql`

```sql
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
```

#### `backend/data/club-seed.sql`

```sql
WITH seed(id, slug, title, sort_order) AS (VALUES
    (1, 'home', 'Главная', 10),
    (2, 'about', 'О клубе', 20),
    (3, 'news', 'Новости и события', 30),
    (4, 'routes', 'Маршруты', 40),
    (5, 'gallery', 'Галерея', 50),
    (6, 'contacts', 'Контакты', 60)
)
INSERT INTO site_sections (id, slug, title, sort_order)
SELECT id, slug, title, sort_order FROM seed WHERE NOT EXISTS (SELECT 1 FROM site_sections);

WITH seed(section_id, block_key, title, body, sort_order) AS (VALUES
    (1, 'intro', 'Велоклуб', 'Клуб объединяет тех, кто любит ездить на велосипеде. Мы проводим совместные выезды, тренировки и занятия для начинающих.', 10),
    (1, 'latest', 'Последние новости', 'Анонсы клубных выездов, тренировок и мастер-классов.', 20),
    (1, 'routes', 'Рекомендуемые маршруты', 'Подберите маршрут по дистанции и уровню подготовки.', 30),
    (2, 'history', 'Как появился клуб', 'Клуб вырос из регулярных прогулок небольшой группы велосипедистов. Со временем к выездам добавились тренировки и занятия по технике езды.', 10),
    (2, 'activities', 'Чем мы занимаемся', 'Проводим прогулочные заезды, тренировки для разных уровней подготовки и мастер-классы по уходу за велосипедом.', 20),
    (2, 'rides', 'Как проходят выезды', 'Перед стартом группа обсуждает маршрут, темп и места остановок. На выезд нужно взять шлем, воду и исправный велосипед.', 30),
    (3, 'intro', 'Новости и события', 'Здесь публикуются анонсы заездов, тренировок, занятий и мастер-классов.', 10),
    (4, 'embankment', 'По набережной', 'Маршрут проходит вдоль реки и по лесной дороге.', 10),
    (4, 'stadium', 'Тренировочный круг', 'Короткий круг подходит для тренировки в спокойном темпе.', 20),
    (4, 'hills', 'По холмам', 'На маршруте есть протяжённые подъёмы.', 30),
    (5, 'intro', 'Галерея', 'Иллюстрации к заездам, маршрутам и занятиям клуба.', 10),
    (6, 'join', 'Как присоединиться', 'Выберите открытый выезд в разделе новостей и прочитайте условия участия. Время и точка старта указаны в анонсе.', 10),
    (6, 'meeting', 'Место встречи', 'В зависимости от маршрута группа собирается у клубного дома или у стадиона. Точку встречи уточняйте в анонсе.', 20),
    (6, 'equipment', 'Что взять на выезд', 'Подготовьте исправный велосипед, шлем, воду и запасную камеру.', 30)
)
INSERT INTO section_texts (section_id, block_key, title, body, sort_order)
SELECT section_id, block_key, title, body, sort_order FROM seed WHERE NOT EXISTS (SELECT 1 FROM section_texts);

WITH seed(id, path, alt_text) AS (VALUES
    (1, '/images/news1.jpg', 'Иллюстрация к клубному заезду по набережной'),
    (2, '/images/news2.jpg', 'Иллюстрация к вечерней велосипедной тренировке'),
    (3, '/images/news3.jpg', 'Иллюстрация к командной гонке по холмам'),
    (4, '/images/news4.jpg', 'Иллюстрация к занятиям школы велосипедиста'),
    (5, '/images/news5.jpg', 'Иллюстрация к мастер-классу по обслуживанию велосипеда')
)
INSERT INTO site_images (id, path, alt_text)
SELECT id, path, alt_text FROM seed WHERE NOT EXISTS (SELECT 1 FROM site_images);

WITH seed(section_id, image_id, caption, sort_order) AS (VALUES
    (5, 1, 'Открытие сезона', 10),
    (5, 2, 'Вечерняя тренировка', 20),
    (5, 3, 'Гонка по холмам', 30),
    (5, 4, 'Школа велосипедиста', 40),
    (5, 5, 'Обслуживание велосипеда', 50)
)
INSERT INTO section_images (section_id, image_id, caption, sort_order)
SELECT section_id, image_id, caption, sort_order FROM seed WHERE NOT EXISTS (SELECT 1 FROM section_images);
```

#### `backend/data/club-catalog-seed.sql`

```sql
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
SELECT seed.id, c.id, seed.title, '/images/gallery/gallery' || seed.id || '.jpg', seed.description
FROM seed JOIN categories c ON c.scope = 'gallery' AND c.code = seed.code
WHERE NOT EXISTS (SELECT 1 FROM gallery_images);
```

#### `backend/data/news.json`

```json
[
  {
    "id": "1",
    "category": "rides",
    "title": "Открытие сезона: клубный заезд по набережной",
    "date": "2026-04-12",
    "image": "/images/news1.jpg",
    "shortText": "Традиционный заезд откроет велосезон. Маршрут 35 км, старт от клубного дома в 10:00.",
    "fullText": "Традиционный клубный заезд откроет велосезон. Маршрут протяжённостью 35 км пройдёт по набережной и лесной дороге. Старт от клубного дома в 10:00, на маршруте предусмотрены две остановки с горячим чаем. Участие бесплатное, обязательны шлем и исправный велосипед. Для новичков подготовлена группа с пониженным темпом."
  },
  {
    "id": "2",
    "category": "training",
    "title": "Вечерние тренировки по вторникам и четвергам",
    "date": "2026-05-03",
    "image": "/images/news2.jpg",
    "shortText": "Группа здоровья и техники езды собирается дважды в неделю на стадионе.",
    "fullText": "Дважды в неделю на стадионе собирается тренировочная группа. Занятия включают разминку, работу над техникой педалирования, езду в группе и интервальные ускорения. Тренировки рассчитаны на любой уровень подготовки, темп подбирается индивидуально. Начало в 19:00, длительность полтора часа."
  },
  {
    "id": "3",
    "category": "rides",
    "title": "Гонка выходного дня: 60 километров по холмам",
    "date": "2026-06-21",
    "image": "/images/news3.jpg",
    "shortText": "Командная гонка с раздельным стартом. Регистрация открыта до 15 июня.",
    "fullText": "Командная гонка пройдёт по холмистой трассе длиной 60 километров. Старт раздельный, интервал между командами две минуты. Победителей определят по суммарному времени трёх лучших участников. Регистрация открыта до 15 июня, стартовый взнос покрывает питание на финише и памятные медали."
  },
  {
    "id": "4",
    "category": "education",
    "title": "Школа велосипедиста: безопасность на дороге",
    "date": "2026-07-08",
    "image": "/images/news4.jpg",
    "shortText": "Бесплатные занятия для начинающих: правила движения, сигналы, езда в городе.",
    "fullText": "Для начинающих велосипедистов проводятся бесплатные занятия. Темы курса: правила дорожного движения для велосипедистов, подача сигналов, безопасная езда в городе и в группе, выбор экипировки. Занятия ведут опытные инструкторы клуба, по окончании выдаётся памятка участника."
  },
  {
    "id": "5",
    "category": "maintenance",
    "title": "Мастер-класс по обслуживанию велосипеда",
    "date": "2026-08-15",
    "image": "/images/news5.jpg",
    "shortText": "Учимся самостоятельно регулировать тормоза, переключатели и менять камеру.",
    "fullText": "Мастер-класс посвящён самостоятельному обслуживанию велосипеда. Участники научатся регулировать тормоза и переключатели, менять камеру и покрышку, смазывать цепь и проверять затяжку ключевых узлов. Все инструменты предоставляет клуб, количество мест ограничено."
  }
]
```

#### `backend/data/club-migrate-v2.sql`

```sql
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
```

#### `backend/data/club-migrate-v3.sql`

```sql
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
```

#### `backend/data/.htaccess`

```text
Require all denied
```

<a id="ui"></a>

## 6. Фронтенд

### Страницы и компоненты

`index.html` загружает `src/main.jsx`. Компонент App подключает Provider, AppRoutes создаёт BrowserRouter и вложенные маршруты. Layout выводит общее меню, переключатель темы и Outlet. Имена страниц в таблице соответствуют файлам `frontend/src/components/Имя.jsx`.

| URL на порту 5173 | Компонент | Задача |
|---|---|---|
| `/` | HomePage | Главный экран, первые три новости и три маршрута |
| `/about` | SectionPage | Блоки раздела about |
| `/news` | NewsList | Поиск, категория, число совпадений, последняя просмотренная публикация |
| `/news/:id` | NewsDetail | Полная публикация из Redux и возврат к списку |
| `/routes` | RoutesPage | Каталог с кнопками фильтра |
| `/routes/:id` | RouteDetail | Дистанция, место старта и подробности поездки |
| `/gallery` | GalleryPage | Фильтр, сетка и диалог фотографии |
| `/contacts` | SectionPage | Тот же шаблон с кодом contacts |
| `/editor/news` | NewsEditor и вложенный NewsEditorForm | Создание, изменение и подтверждение удаления |
| `*` | Ветка AppRoutes | Сообщение о неизвестном адресе и возврат на главную |

NewsCard выводит карточку и ссылку на публикацию. LoadStatus отображает ожидание или ошибку и при наличии обработчика предлагает повтор. Утилита formatDate меняет представление даты на ДД.ММ.ГГГГ.

### Магазин и личный кабинет

| Страница | Компонент | Состояние и действия |
|---|---|---|
| /login | LoginPage | auth.user, status, error. Начальная проверка сессии в App, повторное чтение корзины после входа |
| /shop | ShopPage | products.items из GET, локальный фильтр kind, POST обновляет cart |
| /cart | CartPage | cart.items и total. selectCartCount суммирует quantity. Заказ очищает срез |
| /orders | OrdersPage | orders.items, status, error. Перед уходом список очищается |
| /admin | AdminPage | AdminOnly, вкладки по ?tab=news, routes, gallery, products, orders. Общая форма CatalogEditor, NewsEditor и OrdersAdmin |
| /editor/news | NewsEditor | Та же проверка AdminOnly, тот же обработчик сохранения |

Четыре прежних среза news, routes, gallery, categories сохранены. Запросами управляют компоненты через Axios, редюсеры принимают результаты через dispatch. Авторизация и корзина не записываются в localStorage.

### Откуда берутся данные

Базовый адрес браузера совпадает с адресом сайта. Axios получает относительные пути из `frontend/src/config.js`. Прокси описан в `frontend/vite.config.js`. Серверный fetch используется внутри JSON Server.

| Кто вызывает | Запрос | Куда попадает результат |
|---|---|---|
| AppRoutes при монтировании | GET `/api/routes.php`, `/api/gallery.php`, `/api/categories.php` | Срезы routes, gallery, categories |
| AppRoutes при монтировании | GET `/api/sections.php?include=content`, `/api/images.php` | Локальные состояния sections и images |
| useNewsLoad в HomePage, NewsList и NewsEditor | GET `/news-data/news` → JSON Server `/news` → PHP `/api/news.php` | Срез news |
| saveNews в AppRoutes | POST `/api/news.php`, PUT `/api/news.php?id=:id` | Ответ сервера заменяет сохранённую запись в списке, затем выполняется сортировка |
| deleteNews в AppRoutes | DELETE `/api/news.php?id=:id` | После успешного ответа запись исключается из Redux |

### Redux и локальное состояние

`configureStore` объединяет восемь редюсеров. Каждый createSlice задаёт начальное состояние и обработчики действий. Компонент вызывает dispatch, редюсер обновляет соответствующий срез, а useSelector подписывает компонент на выбранные данные. Для новостей начальный статус idle означает, что запрос ещё не запускался. Далее следуют loading и ready либо error. Запросы выполняются за пределами редюсеров.

Через Outlet передаются sections, lastViewedId, setLastViewedId и reloadNews. Тема сохраняется под ключом veloclub-theme в localStorage. Выбранная фотография и кнопка фильтра галереи живут в GalleryPage. Параметры поиска новостей находятся в URL. После перезагрузки Redux создаётся заново.

### Точка входа и обмен данными

#### `frontend/src/components/AdminPage.jsx`

```jsx
import { useEffect, useState } from 'react'
import { NavLink, useSearchParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import { ROUTES_URL, GALLERY_URL, PRODUCTS_URL, CART_URL } from '../config.js'
import { selectCategoriesState } from '../features/categories/categoriesSlice.js'
import { selectRoutesState, setRoutes } from '../features/routes/routesSlice.js'
import { selectGalleryState, setGallery } from '../features/gallery/gallerySlice.js'
import { selectProductsState, setProducts } from '../features/shop/productsSlice.js'
import { setCart } from '../features/cart/cartSlice.js'
import { kinds, money } from '../utils.js'
import NewsEditor from './NewsEditor.jsx'
import { OrdersAdmin } from './OrdersPage.jsx'
import LoadStatus from './LoadStatus.jsx'

const tabs = { news: 'Новости', routes: 'Маршруты', gallery: 'Галерея', products: 'Товары', orders: 'Заказы' }
const title = ['title', 'Название', 160]
const category = ['categoryId', 'Категория', 'select']
const description = ['description', 'Описание', 2000]
const catalogs = {
  routes: {
    url: ROUTES_URL, select: selectRoutesState, save: setRoutes,
    fields: [title, category, ['distanceKm', 'Дистанция, км', 'number'], ['startPoint', 'Место старта', 255],
      ['description', 'Описание', 4000], ['details', 'Подробности', 8000]],
  },
  gallery: {
    url: GALLERY_URL, select: selectGalleryState, save: setGallery,
    fields: [title, category, ['photo', 'Фотография', 'file'], description, ['details', 'Подробности', 4000, true]],
  },
  products: {
    url: PRODUCTS_URL, select: selectProductsState, save: setProducts,
    fields: [title, ['kind', 'Тип товара', 'select'], ['price', 'Цена, ₽', 'number'], description,
      ['imagePath', 'Путь к изображению', 255, true]],
  },
}

function PhotoPicker({ current }) {
  const [preview, setPreview] = useState('')
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  function choose(event) {
    const input = event.target
    const file = input.files[0]
    const tooLarge = file && file.size > 8 * 1024 * 1024
    input.setCustomValidity(tooLarge ? 'Выберите файл до 8 МБ' : '')
    if (tooLarge) input.reportValidity()
    setPreview(file && !tooLarge ? URL.createObjectURL(file) : '')
  }

  return <div>
    <label>{current ? 'Заменить фотографию' : 'Фотография'}
      <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" required={!current}
        aria-describedby="photo-help" onChange={choose} />
    </label>
    <small id="photo-help">JPEG, PNG или WebP до 8 МБ и 24 Мп. {current && 'Без нового файла сохранится прежний снимок.'}</small>
    {(preview || current) && <img className="photo-preview" src={preview || current} alt="Предпросмотр фотографии" />}
  </div>
}

// У трёх каталогов общий цикл редактирования, состав полей задаётся выше.
function CatalogEditor({ tab }) {
  const { url, select, save, fields } = catalogs[tab]
  const resource = useSelector(select)
  const categories = useSelector(selectCategoriesState)
  const dispatch = useDispatch()
  const [record, setRecord] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function write(id, body) {
    if (!body && !window.confirm('Удалить запись? Это действие нельзя отменить.')) return
    setBusy(true)
    setError('')
    setMessage('')
    try {
      if (!body) await axios.delete(url, { params: { id } })
      else if (body instanceof FormData) await axios.post(url, body, { params: { id } })
      else if (id) await axios.put(url, body, { params: { id } })
      else await axios.post(url, body)
      setRecord(null)
      setMessage(body ? 'Запись сохранена' : 'Запись удалена')
      dispatch(save((await axios.get(url)).data))
      if (tab === 'products') dispatch(setCart((await axios.get(CART_URL)).data))
    } catch (e) {
      setError(e.response?.data?.error || 'Ошибка запроса. Обновите список.')
    } finally { setBusy(false) }
  }

  function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (tab === 'gallery' && form.get('photo')?.name) {
      write(record.id, form)
      return
    }
    form.delete('photo')
    const body = Object.fromEntries(form)
    if (tab === 'gallery') body.path = record.path
    for (const [key, , type] of fields) {
      if (type === 'file') continue
      if (type === 'number' || key === 'categoryId') body[key] = Number(body[key])
      else body[key] = body[key].trim() || null
    }
    write(record.id, body)
  }

  function start(item) {
    setRecord(item)
    setError('')
    setMessage('')
  }

  return <div className="editor-layout">
    <header className="page-heading page-tools">
      <h1>{tabs[tab]}</h1>
      <button className="button button-green" type="button" disabled={busy || !!record} onClick={() => start({})}>Добавить</button>
    </header>
    <LoadStatus resource={resource} />
    {tab !== 'products' && <LoadStatus resource={categories} />}
    {message && <p role="status">{message}</p>}
    {error && <p role="alert" className="status-error">{error}</p>}
    {record && <form className="editor-form" onSubmit={submit}>
      <h2>{record.id ? 'Редактирование' : 'Новая запись'}</h2>
      <fieldset disabled={busy}>
        {fields.map(([name, label, type, optional]) => {
          if (type === 'file') return <PhotoPicker key={name} current={record.path} />
          const props = { name, defaultValue: record[name] ?? '', required: !optional }
          return <label key={name}>{label}{optional && ' (необязательно)'}
            {type === 'select' ? <select {...props}>
              <option value="">Выберите значение</option>
              {name === 'kind' ? Object.entries(kinds).map(([key, text]) => <option key={key} value={key}>{text}</option>) :
                categories.items.filter(item => item.scope === tab).map(item =>
                  <option key={item.id} value={item.id}>{item.name}</option>)}
            </select> : type === 'number' ? <input {...props} type="number" min="0.01" step="0.01" /> :
              type > 255 ? <textarea {...props} rows={4} maxLength={type} /> :
                <input {...props} maxLength={type} placeholder={type === 255 && name !== 'startPoint' ? '/images/… или https://…' : ''} />}
          </label>
        })}
        <div className="editor-actions">
          <button type="submit" className="button button-green">Сохранить</button>
          <button type="button" className="button button-secondary" onClick={() => start(null)}>Отмена</button>
        </div>
      </fieldset>
    </form>}
    {!record && <ul className="editor-list">
      {resource.items.map(item => <li className="editor-record" key={item.id}>
        <div className="editor-record-row">
          <div className="editor-record-info">
            <strong>{item.title}</strong>
            <div className="meta">{item.price ? money(item.price) : item.path || item.startPoint}</div>
          </div>
          <div className="editor-actions">
            <button type="button" className="button button-secondary" disabled={busy} onClick={() => start(item)}>Изменить</button>
            <button type="button" className="button button-danger" disabled={busy} onClick={() => write(item.id)}>Удалить</button>
          </div>
        </div>
      </li>)}
    </ul>}
  </div>
}

export default function AdminPage({ images, saveNews, deleteNews }) {
  const [params] = useSearchParams()
  const tab = Object.keys(tabs).includes(params.get('tab')) ? params.get('tab') : 'news'
  return <>
    <nav className="catalog-filter admin-tabs" aria-label="Админ-панель">
      {Object.entries(tabs).map(([key, label]) =>
        <NavLink key={key} to={'/admin?tab=' + key} aria-current={key === tab ? 'page' : false}
          className={'button ' + (key === tab ? 'button-green' : 'button-secondary')}>{label}</NavLink>)}
    </nav>
    {tab === 'news' ? <NewsEditor images={images} onSave={saveNews} onDelete={deleteNews} /> :
      tab === 'orders' ? <OrdersAdmin /> : <CatalogEditor key={tab} tab={tab} />}
  </>
}
```

#### `frontend/src/components/CartPage.jsx`

```jsx
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { CART_URL, ORDERS_URL } from '../config.js'
import { selectCartState, setCart, clearCart } from '../features/cart/cartSlice.js'
import { selectUser } from '../features/auth/authSlice.js'
import { AccessDenied } from './LoginPage.jsx'
import LoadStatus from './LoadStatus.jsx'
import { money } from '../utils.js'

export default function CartPage() {
  const dispatch = useDispatch()
  const cart = useSelector(selectCartState)
  const user = useSelector(selectUser)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [order, setOrder] = useState(null)
  if (!user) return <AccessDenied message="Войдите, чтобы увидеть корзину" />
  if (cart.status !== 'ready') return <LoadStatus resource={cart} />

  // Сервер возвращает пересчитанные суммы после каждой операции.
  async function change(productId, quantity) {
    setError('')
    setBusy(true)
    try {
      if (!productId) {
        const { data } = await axios.post(ORDERS_URL, {})
        setOrder(data.id)
        dispatch(clearCart())
      } else {
        const { data } = quantity
          ? await axios.put(CART_URL, { productId, quantity })
          : await axios.delete(CART_URL, { params: { productId } })
        dispatch(setCart(data))
      }
    } catch (e) {
      setError(e.response?.data?.error || 'Не удалось обновить корзину')
    } finally { setBusy(false) }
  }
  return <>
    <header className="page-heading"><h1>Корзина</h1></header>
    {error && <p role="alert">{error}</p>}
    {order && <p role="status">Заказ №{order} оформлен. <Link to="/orders">Мои заказы</Link></p>}
    {!cart.items.length ? <>
      <p>Корзина пуста</p><Link className="button button-green" to="/shop">В магазин</Link>
    </> : <>
      <ul className="editor-list cart-list">
        {cart.items.map(({ productId, title, price, quantity, subtotal }) =>
          <li className="content-card cart-item" key={productId}>
            <div><h2>{title}</h2>{money(price)} за единицу</div>
            <div className="cart-quantity" role="group" aria-label={title}>
              <button type="button" aria-label={'Уменьшить количество ' + title} className="button button-secondary"
                disabled={busy || quantity <= 1} onClick={() => change(productId, quantity - 1)}>−</button>
              <strong>{quantity}</strong>
              <button type="button" aria-label={'Увеличить количество ' + title} className="button button-secondary"
                disabled={busy || quantity >= 99} onClick={() => change(productId, quantity + 1)}>+</button>
            </div>
            <strong>{money(subtotal)}</strong>
            <button type="button" className="button button-danger" disabled={busy}
              onClick={() => { if (window.confirm('Удалить из корзины «' + title + '»?')) change(productId) }}>Удалить</button>
          </li>)}
      </ul>
      <div className="cart-total">
        <strong>Итого {money(cart.total)}</strong>
        <button type="button" className="button button-green" disabled={busy} onClick={() => change()}>Оформить заказ</button>
      </div>
    </>}
  </>
}
```

#### `frontend/src/components/LoginPage.jsx`

```jsx
import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectAuthState } from '../features/auth/authSlice.js'
import LoadStatus from './LoadStatus.jsx'

export function AccessDenied({ message = 'Для входа в админ-панель нужны права администратора' }) {
  const { pathname } = useLocation()
  const { user, status } = useSelector(selectAuthState)
  if (status === 'idle' || status === 'loading') return <p role="status">Проверяем вход…</p>
  return <section className="page-heading">
    <h1>{user ? '403 · Доступ запрещён' : 'Требуется вход'}</h1>
    <p>{message}</p>
    {user ? <Link to="/">На главную</Link> :
      <Link className="button button-green" state={{ from: pathname }} to="/login">Войти</Link>}
  </section>
}

export function AdminOnly({ children }) {
  const auth = useSelector(selectAuthState)
  if (auth.status !== 'ready') return <LoadStatus resource={auth} />
  return auth.user?.role === 'admin' ? children : <AccessDenied />
}

export default function LoginPage({ login }) {
  const auth = useSelector(selectAuthState)
  const { state } = useLocation()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  if (auth.user) return <Navigate replace to={state?.from || '/'} />
  async function submit(event) {
    event.preventDefault()
    const { username, password } = event.currentTarget.elements
    setBusy(true)
    try {
      await login({ login: username.value, password: password.value })
    } catch (e) {
      setError(e.response?.data?.error || 'Сервис входа недоступен')
      setBusy(false)
    }
  }
  return <form className="editor-form login-form" onSubmit={submit}>
    <h1>Вход в клуб</h1>
    <label>Логин<input name="username" autoComplete="username" required /></label>
    <label>Пароль<input name="password" type="password" autoComplete="current-password" required /></label>
    {error && <p className="status-error" role="alert">{error}</p>}
    <div className="editor-actions">
      <button className="button button-green" disabled={busy || auth.status === 'loading'} type="submit">Войти</button>
    </div>
    <p className="status">Демо: admin/admin123, user/user123</p>
  </form>
}
```

#### `frontend/src/components/OrdersPage.jsx`

```jsx
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import { ORDERS_URL } from '../config.js'
import { selectUser } from '../features/auth/authSlice.js'
import { selectOrdersState, setOrders, setOrdersLoading, setOrdersError } from '../features/orders/ordersSlice.js'
import { AccessDenied } from './LoginPage.jsx'
import LoadStatus from './LoadStatus.jsx'
import { money } from '../utils.js'

const statuses = { new: 'Новый', processing: 'В работе', done: 'Выполнен', cancelled: 'Отменён' }

export function OrdersAdmin() {
  return <OrdersPage all />
}

export default function OrdersPage({ all = false }) {
  const user = useSelector(selectUser)
  const dispatch = useDispatch()
  const orders = useSelector(selectOrdersState)
  const [revision, setRevision] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    const controller = new AbortController()
    dispatch(setOrdersLoading())
    axios.get(ORDERS_URL, { signal: controller.signal, params: all ? { all: 1 } : {} })
      .then(({ data }) => dispatch(setOrders(data)))
      .catch(e => {
        if (!controller.signal.aborted) dispatch(setOrdersError(e.response?.data?.error || 'Заказы недоступны'))
      })
    return () => {
      controller.abort()
      dispatch(setOrders([]))
    }
  }, [user, dispatch, all, revision])

  async function update(id, status) {
    if (!status && !window.confirm('Удалить заказ №' + id + ' вместе с позициями?')) return
    setBusy(true)
    setError('')
    try {
      const params = { id }
      if (status) await axios.put(ORDERS_URL, { status }, { params })
      else await axios.delete(ORDERS_URL, { params })
      setRevision(value => value + 1)
    } catch (e) {
      setError(e.response?.data?.error || 'Не удалось изменить заказ')
    } finally { setBusy(false) }
  }
  if (!user) return <AccessDenied message="Войдите, чтобы увидеть свои заказы" />
  return <>
    <header className="page-heading page-tools">
      <h1>{all ? 'Все заказы' : 'Мои заказы'}</h1>
      {!all && user.role === 'admin' && <Link to="/admin?tab=orders">Все заказы</Link>}
    </header>
    <LoadStatus resource={orders} />
    {error && <p role="alert">{error}</p>}
    {orders.status === 'ready' && !orders.items.length && <p role="status">Заказов пока нет. <Link to="/shop">В магазин</Link></p>}
    {orders.status === 'ready' && orders.items.map(order => <article key={order.id} className="content-card order-card">
      <div className="page-tools">
        <h2>Заказ №{order.id} · {money(order.total)}</h2>
        <span className="badge-role">{statuses[order.status]}</span>
      </div>
      <div className="meta">{order.login} {new Date(order.createdAt).toLocaleString('ru-RU')}</div>
      <ul>{order.items.map((item, index) => <li key={index}>
        {item.title} · {item.quantity} × {money(item.price)} = {money(item.subtotal)}
      </li>)}</ul>
      {all && <div className="editor-actions">
        <label>Статус <select className="theme-toggle" value={order.status} disabled={busy}
          onChange={event => update(order.id, event.target.value)}>
          {Object.entries(statuses).map(([code, title]) => <option key={code} value={code}>{title}</option>)}
        </select></label>
        <button type="button" className="button button-danger" disabled={busy} onClick={() => update(order.id)}>Удалить заказ</button>
      </div>}
    </article>)}
  </>
}
```

#### `frontend/src/components/ShopPage.jsx`

```jsx
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import { CART_URL } from '../config.js'
import { selectUser } from '../features/auth/authSlice.js'
import { selectProductsState } from '../features/shop/productsSlice.js'
import { setCart, selectCartState } from '../features/cart/cartSlice.js'
import LoadStatus from './LoadStatus.jsx'
import { kinds, money } from '../utils.js'

// Для новых позиций без фотографии оставляем пиктограмму раздела.
function ProductArt({ item }) {
  if (item.imagePath) return <img loading="lazy" className="product-art" src={item.imagePath} alt={item.title} />
  return <div className={'product-art ' + item.kind} aria-hidden="true">
    <svg viewBox="0 0 100 70" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      {item.kind === 'rental' && <>
        <circle cx="23" cy="46" r="15"/><circle cx="77" cy="46" r="15"/>
        <path d="M23 46 39 22 49 46H23M49 46 67 22H39L36 16M30 16H42M77 46 63 12H75"/>
      </>}
      {item.kind === 'training' && <>
        <circle cx="50" cy="39" r="24"/><path d="M50 15V7M44 7H56M68 22 74 16M50 39 61 28M50 22V24M33 39H35M65 39H67M50 54V56"/>
      </>}
      {item.kind === 'equipment' && <>
        <path d="M15 39Q18 12 51 12Q82 12 85 39L65 43 48 53H27Z M27 39H65L77 34M34 22Q46 25 48 33M54 19Q65 22 68 29M42 54 54 63 65 44"/>
      </>}
    </svg>
  </div>
}

export default function ShopPage() {
  const products = useSelector(selectProductsState)
  const user = useSelector(selectUser)
  const cart = useSelector(selectCartState)
  const dispatch = useDispatch()
  const [kind, setKind] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState({})
  const items = products.items.filter(item => !kind || item.kind === kind)

  useEffect(() => {
    if (!notice.id) return
    const timer = setTimeout(() => setNotice({}), 4000)
    return () => clearTimeout(timer)
  }, [notice])

  async function add(id) {
    setBusy(true)
    try {
      const { data } = await axios.post(CART_URL, { productId: id, quantity: 1 })
      dispatch(setCart(data))
      setNotice({ id })
    } catch (e) {
      setNotice({ id, error: e.response?.data?.error || 'Не удалось добавить товар' })
    } finally { setBusy(false) }
  }
  return <>
    <header className="page-heading"><h1>Магазин</h1></header>
    <div className="catalog-filter">
      {Object.entries({ '': 'Все', ...kinds }).map(([value, name]) =>
        <button key={value} type="button" className="button button-secondary" aria-pressed={kind === value}
          onClick={() => setKind(value)}>{name}</button>)}
    </div>
    <LoadStatus resource={products} />
    {user && notice.id && <div className="shop-notice">
      {notice.error ? <span role="alert">{notice.error}</span> :
        <span role="status">Добавлено · <Link to="/cart">Перейти в корзину</Link></span>}
      <button type="button" aria-label="Закрыть уведомление" onClick={() => setNotice({})}>×</button>
    </div>}
    {products.status === 'ready' && !items.length && <p role="status">В этом разделе пока нет товаров.</p>}
    <div className="tile-grid">
      {items.map(item => <article key={item.id} className="content-card product-card">
        <ProductArt item={item} />
        <div className="meta">{kinds[item.kind]}</div>
        <h2>{item.title}</h2><p>{item.description}</p>
        <div className="product-actions">
          <strong className="price">{money(item.price)}</strong>
          {user ? <button type="button" disabled={busy || cart.status === 'loading'} className="button button-green"
            onClick={() => add(item.id)}>В корзину</button> :
            <Link className="text-link" state={{ from: '/shop' }} to="/login">Войти, чтобы купить</Link>}
        </div>
      </article>)}
    </div>
  </>
}
```

#### `frontend/src/features/auth/authSlice.js`

```js
import { createSlice } from '@reduxjs/toolkit'

const initialState = { user: null, status: 'idle', error: null }
const slice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthLoading(state) {
      state.status = 'loading'
      state.error = null
    },
    setUser(state, action) {
      state.user = action.payload
      state.status = 'ready'
      state.error = null
    },
    setAuthError(state, action) {
      state.status = 'error'
      state.error = action.payload
    },
    clearUser: () => ({ ...initialState, status: 'ready' }),
  },
})

export const { setUser, setAuthLoading, setAuthError, clearUser } = slice.actions
export const selectAuthState = state => state.auth
export const selectUser = state => state.auth.user
export default slice.reducer
```

#### `frontend/src/features/cart/cartSlice.js`

```js
import { createSlice } from '@reduxjs/toolkit'

const initialState = { items: [], total: 0, status: 'idle', error: null }
const slice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setCartLoading(state) {
      state.status = 'loading'
      state.error = null
    },
    setCart(state, action) {
      state.items = action.payload.items
      state.total = action.payload.total
      state.status = 'ready'
      state.error = null
    },
    setCartError(state, action) {
      state.status = 'error'
      state.error = action.payload
    },
    clearCart: () => ({ ...initialState, status: 'ready' }),
  },
})

export const { setCart, setCartLoading, setCartError, clearCart } = slice.actions
export const selectCartState = state => state.cart
export const selectCartCount = state => state.cart.items.reduce((sum, item) => sum + item.quantity, 0)
export default slice.reducer
```

#### `frontend/src/features/orders/ordersSlice.js`

```js
import { createSlice } from '@reduxjs/toolkit'

const initialState = { items: [], status: 'idle', error: null }
const slice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    setOrdersLoading(state) {
      state.status = 'loading'
      state.error = null
    },
    setOrders(state, action) {
      state.items = action.payload
      state.status = 'ready'
      state.error = null
    },
    setOrdersError(state, action) {
      state.status = 'error'
      state.error = action.payload
    },
  },
})

export const { setOrders, setOrdersLoading, setOrdersError } = slice.actions
export const selectOrdersState = state => state.orders

export default slice.reducer
```

#### `frontend/src/features/shop/productsSlice.js`

```js
import { createSlice } from '@reduxjs/toolkit'

const initialState = { items: [], status: 'idle', error: null }
const slice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setProductsLoading(state) {
      state.status = 'loading'
      state.error = null
    },
    setProducts(state, action) {
      state.items = action.payload
      state.status = 'ready'
      state.error = null
    },
    setProductsError(state, action) {
      state.status = 'error'
      state.error = action.payload
    },
  },
})

export const { setProducts, setProductsLoading, setProductsError } = slice.actions
export const selectProductsState = state => state.products

export default slice.reducer
```

#### `frontend/index.html`

```html
<!doctype html>
<html lang="ru">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="Новости, маршруты и совместные поездки велоклуба в Муроме." />
    <title>Велоклуб в Муроме</title>
  </head>
  <body>
    <div id="root"></div>
    <noscript>Для просмотра сайта включите JavaScript в браузере.</noscript>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

#### `frontend/src/main.jsx`

```jsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

#### `frontend/src/App.jsx`

```jsx
import { useEffect, useRef, useState } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import axios from 'axios'
import store from './app/store.js'
import { Provider, useDispatch, useSelector } from 'react-redux'
import { selectNewsState, setNews } from './features/news/newsSlice.js'
import { loadNews } from './features/news/useNewsLoad.js'
import { setRoutes, setRoutesError } from './features/routes/routesSlice.js'
import { setGallery, setGalleryError } from './features/gallery/gallerySlice.js'
import { setCategories, setCategoriesError } from './features/categories/categoriesSlice.js'
import { API_URL, CATEGORIES_URL, GALLERY_URL, IMAGES_URL, ROUTES_URL, SECTIONS_URL } from './config.js'
import Layout from './components/Layout.jsx'
import HomePage from './components/HomePage.jsx'
import NewsList from './components/NewsList.jsx'
import NewsDetail from './components/NewsDetail.jsx'
import SectionPage from './components/SectionPage.jsx'
import NewsEditor from './components/NewsEditor.jsx'
import RoutesPage from './components/RoutesPage.jsx'
import RouteDetail from './components/RouteDetail.jsx'
import GalleryPage from './components/GalleryPage.jsx'

import { AUTH_URL, CART_URL, PRODUCTS_URL } from './config.js'
import { selectUser, setAuthLoading, setAuthError, setUser, clearUser } from './features/auth/authSlice.js'
import { setProducts, setProductsLoading, setProductsError } from './features/shop/productsSlice.js'
import { setCart, setCartLoading, setCartError, clearCart } from './features/cart/cartSlice.js'
import { setOrders } from './features/orders/ordersSlice.js'
import LoginPage, { AdminOnly } from './components/LoginPage.jsx'
import ShopPage from './components/ShopPage.jsx'
import CartPage from './components/CartPage.jsx'
import OrdersPage from './components/OrdersPage.jsx'
import AdminPage from './components/AdminPage.jsx'

const pending = { items: [], status: 'loading', error: null }

// Берёт из ответа PHP сообщение для пользователя.
function errorText(error) {
  return error.response?.data?.error || 'Не удалось выполнить запрос. Проверьте подключение к стенду.'
}

// Загружает данные сайта и передаёт их страницам.
function AppRoutes() {
  const dispatch = useDispatch()
  const { items: news } = useSelector(selectNewsState)
  const [sections, setSections] = useState(pending)
  const [images, setImages] = useState(pending)
  const newsWrite = useRef(false)

  const user = useSelector(selectUser)

  // При смене пользователя отменяем чтение корзины прежнего владельца.
  useEffect(() => {
    if (!user) return
    const controller = new AbortController()
    dispatch(setCartLoading())
    axios.get(CART_URL, { signal: controller.signal })
      .then(({ data }) => dispatch(setCart(data)))
      .catch(error => {
        if (!controller.signal.aborted) dispatch(setCartError(errorText(error)))
      })
    return () => controller.abort()
  }, [dispatch, user])

  async function login(fields) {
    const { data } = await axios.post(AUTH_URL, fields)
    dispatch(setUser(data.user))
  }

  function resetAccount() {
    dispatch(clearUser())
    dispatch(clearCart())
    dispatch(setOrders([]))
  }

  async function logout() {
    await axios.delete(AUTH_URL)
    resetAccount()
  }

  // Загружает основные списки один раз при открытии сайта.
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    dispatch(setAuthLoading())
    dispatch(setProductsLoading())
    axios.get(AUTH_URL, { signal })
      .then(({ data }) => dispatch(setUser(data.user)))
      .catch(error => { if (!signal.aborted) dispatch(setAuthError(errorText(error))) })
    axios.get(PRODUCTS_URL, { signal })
      .then(({ data }) => dispatch(setProducts(data)))
      .catch(error => { if (!signal.aborted) dispatch(setProductsError(errorText(error))) })
    axios.get(ROUTES_URL, { signal })
      .then(({ data }) => dispatch(setRoutes(data)))
      .catch((error) => { if (!signal.aborted) dispatch(setRoutesError(errorText(error))) })
    axios.get(GALLERY_URL, { signal })
      .then(({ data }) => dispatch(setGallery(data)))
      .catch((error) => { if (!signal.aborted) dispatch(setGalleryError(errorText(error))) })
    axios.get(CATEGORIES_URL, { signal })
      .then(({ data }) => dispatch(setCategories(data)))
      .catch((error) => { if (!signal.aborted) dispatch(setCategoriesError(errorText(error))) })
    axios.get(SECTIONS_URL, { signal })
      .then(({ data }) => setSections({ items: data, status: 'ready', error: null }))
      .catch((error) => {
        if (!signal.aborted) setSections({ items: [], status: 'error', error: errorText(error) })
      })
    axios.get(IMAGES_URL, { signal })
      .then(({ data }) => setImages({ items: data, status: 'ready', error: null }))
      .catch((error) => {
        if (!signal.aborted) setImages({ items: [], status: 'error', error: errorText(error) })
      })
    return () => controller.abort()
  }, [dispatch])

  // Повторяет загрузку новостей после сбоя.
  function reloadNews() {
    loadNews(dispatch, true)
  }

  // Отправляет форму в PHP и кладёт сохранённую новость в магазин.
  async function saveNews(fields, id) {
    if (newsWrite.current) throw new Error('Дождитесь завершения предыдущей операции.')
    newsWrite.current = true
    try {
      const { data } = id === undefined ? await axios.post(API_URL, fields) : await axios.put(API_URL + '?id=' + id, fields)
      const items = [...news.filter((item) => item.id !== data.id), data]
      items.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
      dispatch(setNews(items))
    } catch (error) {
      throw new Error(error.response ? errorText(error) : 'Не удалось сохранить новость. Проверьте подключение к стенду.')
    } finally {
      newsWrite.current = false
    }
  }

  // Удаляет запись в PHP и убирает её из списка новостей.
  async function deleteNews(id) {
    if (newsWrite.current) throw new Error('Дождитесь завершения предыдущей операции.')
    newsWrite.current = true
    try {
      await axios.delete(API_URL, { params: { id } })
      dispatch(setNews(news.filter((item) => item.id !== id)))
    } catch (error) {
      throw new Error(errorText(error))
    } finally {
      newsWrite.current = false
    }
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout logout={logout} sections={sections} reloadNews={reloadNews} />}>
          <Route index element={<HomePage />} />
          <Route path="about" element={<SectionPage slug="about" />} />
          <Route path="news" element={<NewsList />} />
          <Route path="news/:id" element={<NewsDetail />} />
          <Route path="routes" element={<RoutesPage />} />
          <Route path="routes/:id" element={<RouteDetail />} />
          <Route path="gallery" element={<GalleryPage />} />
          <Route path="contacts" element={<SectionPage slug="contacts" />} />
          <Route path="login" element={<LoginPage login={login} />} />
          <Route path="shop" element={<ShopPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="admin" element={<AdminOnly>
            <AdminPage images={images} saveNews={saveNews} deleteNews={deleteNews} />
          </AdminOnly>} />
          <Route path="editor/news" element={<AdminOnly>
            <NewsEditor images={images} onSave={saveNews} onDelete={deleteNews} />
          </AdminOnly>} />
          <Route path="*" element={
            <section className="page-heading">
              <h1>Страница не найдена</h1>
              <Link className="text-link" to="/">На главную</Link>
            </section>
          } />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

// Подключает общий магазин ко всем страницам.
export default function App() {
  return <Provider store={store}><AppRoutes /></Provider>
}
```

#### `frontend/src/config.js`

```js
// Эти адреса Vite направляет в PHP внутри учебного контейнера.
export const NEWS_URL = '/news-data/news'
export const API_URL = '/api/news.php'
export const SECTIONS_URL = '/api/sections.php?include=content'
export const IMAGES_URL = '/api/images.php'
export const ROUTES_URL = '/api/routes.php'
export const GALLERY_URL = '/api/gallery.php'
export const CATEGORIES_URL = '/api/categories.php'

export function sectionPath(slug) {
  return slug === 'home' ? '/' : '/' + slug
}

export const AUTH_URL = '/api/auth.php'
export const PRODUCTS_URL = '/api/products.php'
export const CART_URL = '/api/cart.php'
export const ORDERS_URL = '/api/orders.php'
```

#### `frontend/src/utils.js`

```js
// Преобразует дату из базы (ГГГГ-ММ-ДД) в формат ДД.ММ.ГГГГ
export function formatDate(iso) {
  const [year, month, day] = iso.split('-')
  return `${day}.${month}.${year}`
}

export const kinds = { equipment: 'Экипировка', training: 'Тренировки', rental: 'Прокат' }
export const money = value => value.toLocaleString('ru-RU', { style: 'currency', currency: 'RUB', minimumFractionDigits: 0 })
```

#### `frontend/src/app/store.js`

```js
import { configureStore } from '@reduxjs/toolkit'
import news from '../features/news/newsSlice.js'
import routes from '../features/routes/routesSlice.js'
import gallery from '../features/gallery/gallerySlice.js'
import categories from '../features/categories/categoriesSlice.js'

import auth from '../features/auth/authSlice.js'
import products from '../features/shop/productsSlice.js'
import cart from '../features/cart/cartSlice.js'
import orders from '../features/orders/ordersSlice.js'

// Подключает отдельный редюсер для каждого списка.
export default configureStore({
  reducer: { news, routes, gallery, categories, auth, products, cart, orders },
})
```

#### `frontend/src/features/categories/categoriesSlice.js`

```js
import { createSlice } from '@reduxjs/toolkit'

const categoriesSlice = createSlice({
  name: 'categories',
  initialState: { items: [], status: 'loading', error: null },
  reducers: {
    // Сохраняет список категорий.
    setItems(state, action) {
      state.items = action.payload
      state.status = 'ready'
      state.error = null
    },
    // Сохраняет сообщение об ошибке загрузки.
    setError(state, action) {
      state.status = 'error'
      state.error = action.payload
    },
  },
})

export const { setItems: setCategories, setError: setCategoriesError } = categoriesSlice.actions

// Возвращают весь срез или запись по идентификатору.
export const selectCategoriesState = (state) => state.categories
export const selectCategoryById = (id) => (state) =>
  state.categories.items.find((item) => String(item.id) === String(id))

export default categoriesSlice.reducer
```

#### `frontend/src/features/gallery/gallerySlice.js`

```js
import { createSlice } from '@reduxjs/toolkit'

const gallerySlice = createSlice({
  name: 'gallery',
  initialState: { items: [], status: 'loading', error: null },
  reducers: {
    // Сохраняет список фотографий.
    setItems(state, action) {
      state.items = action.payload
      state.status = 'ready'
      state.error = null
    },
    // Сохраняет сообщение об ошибке загрузки.
    setError(state, action) {
      state.status = 'error'
      state.error = action.payload
    },
  },
})

export const { setItems: setGallery, setError: setGalleryError } = gallerySlice.actions

// Возвращают весь срез или запись по идентификатору.
export const selectGalleryState = (state) => state.gallery
export const selectGalleryById = (id) => (state) =>
  state.gallery.items.find((item) => String(item.id) === String(id))

export default gallerySlice.reducer
```

#### `frontend/src/features/news/newsSlice.js`

```js
import { createSlice } from '@reduxjs/toolkit'

export const newsSlice = createSlice({
  name: 'news',
  initialState: { items: [], status: 'idle', error: null },
  reducers: {
    // Отмечает начало загрузки.
    setLoading(state) {
      state.status = 'loading'
      state.error = null
    },
    // Сохраняет список новостей.
    setNews(state, action) {
      state.items = action.payload
      state.status = 'ready'
      state.error = null
    },
    // Сохраняет сообщение об ошибке загрузки.
    setError(state, action) {
      state.status = 'error'
      state.error = action.payload
    },
  },
})

export const { setLoading, setNews, setError: setNewsError } = newsSlice.actions

// Возвращают весь срез или запись по идентификатору.
export const selectNewsState = (state) => state.news
export const selectNewsById = (id) => (state) =>
  state.news.items.find((item) => String(item.id) === String(id))

export default newsSlice.reducer
```

#### `frontend/src/features/news/useNewsLoad.js`

```js
import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import store from '../../app/store.js'
import { NEWS_URL } from '../../config.js'
import { selectNewsState, setLoading, setNews, setNewsError } from './newsSlice.js'

// Читает текущий статус прямо перед запросом, чтобы одновременные вызовы не дублировались.
export function loadNews(dispatch, retry = false) {
  const { status } = selectNewsState(store.getState())
  if (status !== 'idle' && !(retry && status === 'error')) return
  dispatch(setLoading())
  axios.get(NEWS_URL)
    .then(({ data }) => dispatch(setNews(data)))
    .catch((error) => dispatch(setNewsError(error.response?.data?.error || 'Не удалось загрузить новости.')))
}

// Загружает новости при первом открытии страницы со списком.
export default function useNewsLoad() {
  const dispatch = useDispatch()
  const news = useSelector(selectNewsState)
  useEffect(() => {
    if (news.status === 'idle') loadNews(dispatch)
  }, [news.status, dispatch])
  return news
}
```

#### `frontend/src/features/routes/routesSlice.js`

```js
import { createSlice } from '@reduxjs/toolkit'

const routesSlice = createSlice({
  name: 'routes',
  initialState: { items: [], status: 'loading', error: null },
  reducers: {
    // Сохраняет список маршрутов.
    setItems(state, action) {
      state.items = action.payload
      state.status = 'ready'
      state.error = null
    },
    // Сохраняет сообщение об ошибке загрузки.
    setError(state, action) {
      state.status = 'error'
      state.error = action.payload
    },
  },
})

export const { setItems: setRoutes, setError: setRoutesError } = routesSlice.actions

// Возвращают весь срез или запись по идентификатору.
export const selectRoutesState = (state) => state.routes
export const selectRoutesById = (id) => (state) =>
  state.routes.items.find((item) => String(item.id) === String(id))

export default routesSlice.reducer
```

### Компоненты и стили

#### `frontend/src/components/GalleryPage.jsx`

```jsx
import { useEffect, useRef, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectGalleryById, selectGalleryState } from '../features/gallery/gallerySlice.js'
import { selectCategoriesState } from '../features/categories/categoriesSlice.js'
import LoadStatus from './LoadStatus.jsx'

// Выводит карточки галереи, фильтр и увеличенную фотографию.
export default function GalleryPage() {
  const { sections } = useOutletContext()
  const gallery = useSelector(selectGalleryState)
  const categories = useSelector(selectCategoriesState)
  const [categoryId, setCategoryId] = useState(null)
  const [photoId, setPhotoId] = useState(null)
  const dialog = useRef(null)
  const photo = useSelector(selectGalleryById(photoId))
  const photoCategory = categories.items.find(({ id }) => id === photo?.categoryId)
  const intro = sections.items.find(({ slug }) => slug === 'gallery')?.blocks.find(({ key }) => key === 'intro')
  const options = categories.items.filter(({ scope, id }) =>
    scope === 'gallery' || gallery.items.some((item) => item.categoryId === id))
  const items = categoryId === null ? gallery.items : gallery.items.filter((item) => item.categoryId === categoryId)

  // Открывает окно увеличенной фотографии после вывода в разметку.
  useEffect(() => {
    const popup = dialog.current
    if (!popup || popup.open) return
    if (typeof popup.showModal === 'function') popup.showModal()
    else popup.setAttribute('open', '')
  }, [photo])

  // Меняет категорию и обновляет сетку фотографий.
  function filterGallery(id) {
    setCategoryId(id)
  }

  // Выбирает фотографию для увеличенного просмотра.
  function openPhoto(id) {
    setPhotoId(id)
  }

  // Закрывает окно и возвращает фокус на выбранную фотографию.
  function closePhoto() {
    dialog.current?.close?.()
    setPhotoId(null)
  }

  // Закрывает окно по Escape.
  function cancelPhoto(event) {
    event.preventDefault()
    closePhoto()
  }

  // Закрывает окно по клику на затемнённую область.
  function clickBackdrop(event) {
    if (event.target === event.currentTarget) closePhoto()
  }

  return (
    <>
      <header className="page-heading">
        <h1>Галерея</h1>
        {intro && <p>{intro.body}</p>}
      </header>
      <section className="catalog-filter" aria-label="Категории фотографий">
        <button type="button" className="button button-secondary" aria-pressed={categoryId === null}
          onClick={() => filterGallery(null)}>Все фотографии</button>
        {options.map(({ id, name }) => (
          <button key={id} type="button" className="button button-secondary" aria-pressed={categoryId === id}
            onClick={() => filterGallery(id)}>{name}</button>
        ))}
        <LoadStatus resource={categories} pendingText="Загружаем категории…" />
      </section>
      <section aria-label="Фотографии клуба">
        <LoadStatus resource={gallery} pendingText="Загружаем фотографии…" />
        {gallery.status === 'ready' && (
          <>
            <p className="result-count" role="status">{items.length ? 'Найдено: ' + items.length : 'Фотографий в этой категории пока нет.'}</p>
            <div className="tile-grid">
              {items.map(({ id, path, title, description, categoryId: itemCategory }) => (
                <figure key={id} className="gallery-card gallery-photo">
                  <button type="button" className="gallery-image-button" aria-label={'Увеличить: ' + title}
                    onClick={() => openPhoto(id)}>
                    <img className="card-media" src={path} alt="" width="900" height="570" loading="lazy" />
                  </button>
                  <figcaption>
                    <div className="meta">{options.find(({ id: optionId }) => optionId === itemCategory)?.name}</div>
                    <h2>{title}</h2>
                    <p>{description}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </>
        )}
      </section>
      {photo && (
        <dialog ref={dialog} className="gallery-dialog" aria-labelledby="gallery-photo-title"
          onCancel={cancelPhoto} onClick={clickBackdrop}>
          <div className="gallery-dialog-content">
            <div className="page-tools gallery-dialog-heading">
              <h2 id="gallery-photo-title">{photo.title}</h2>
              <button type="button" className="button button-secondary" onClick={closePhoto} autoFocus>Закрыть</button>
            </div>
            <img className="gallery-dialog-image" src={photo.path} alt={photo.description} />
            {photoCategory && <p className="meta">{photoCategory.name}</p>}
            <p>{photo.description}</p>
            {photo.details && <p>{photo.details}</p>}
            <p><a className="text-link" href={photo.path} target="_blank" rel="noopener noreferrer">Открыть в полном размере</a></p>
          </div>
        </dialog>
      )}
    </>
  )
}
```

#### `frontend/src/components/HomePage.jsx`

```jsx
import { Link, useOutletContext } from 'react-router-dom'
import LoadStatus from './LoadStatus.jsx'
import NewsCard from './NewsCard.jsx'
import { useSelector } from 'react-redux'
import useNewsLoad from '../features/news/useNewsLoad.js'
import { selectRoutesState } from '../features/routes/routesSlice.js'

// Выводит информацию о клубе, последние новости и маршруты.
export default function HomePage() {
  const { sections, reloadNews } = useOutletContext()
  const routes = useSelector(selectRoutesState)
  const news = useNewsLoad()
  const blocks = sections.items.find((item) => item.slug === 'home')?.blocks ?? []
  const intro = blocks.find((block) => block.key === 'intro')
  const latest = blocks.find((block) => block.key === 'latest')
  const routeSummary = blocks.find((block) => block.key === 'routes')

  return (
    <>
      {/* Три информационных блока главной — о клубе, новости и маршруты. */}
      <section className="hero" aria-labelledby="home-title">
        <div className="hero-copy">
          <h1 id="home-title">Велоклуб<br /> в Муроме</h1>
          {intro ? <p>{intro.body}</p> : <LoadStatus resource={sections} />}
          <div className="hero-actions">
            <Link className="button button-primary" to="/routes">Смотреть маршруты</Link>
            <Link className="button button-outline" to="/about">О клубе</Link>
          </div>
        </div>
        <div className="hero-visual">
          <img className="hero-media" src="/images/club-ride.png" width="1536" height="1024"
            alt="Группа велосипедистов на дороге вдоль реки" />
        </div>
      </section>

      <section className="home-section" aria-labelledby="latest-title">
        <div className="section-heading">
          <h2 id="latest-title">{latest?.title ?? 'Последние новости'}</h2>
          <Link className="text-link" to="/news">Все новости</Link>
        </div>
        <LoadStatus resource={news} pendingText="Загружаем новости…" onRetry={reloadNews} />
        {news.status === 'ready' && news.items.length === 0 && <p className="status">Публикаций пока нет.</p>}
        {news.items.length > 0 && (
          <div className="tile-grid">
            {news.items.slice(0, 3).map((item) => <NewsCard key={item.id} item={item} />)}
          </div>
        )}
      </section>

      <section className="home-section home-routes" aria-labelledby="routes-title">
        <div className="section-heading">
          <div>
            <h2 id="routes-title">{routeSummary?.title ?? 'Рекомендуемые маршруты'}</h2>
            {routeSummary && <p>{routeSummary.body}</p>}
          </div>
          <Link className="text-link" to="/routes">Все маршруты</Link>
        </div>
        <LoadStatus resource={routes} pendingText="Загружаем маршруты…" />
        {routes.items.length > 0 && (
          <ul className="route-list">
            {routes.items.slice(0, 3).map(({ id, title, distanceKm, startPoint }) => (
              <li key={id}>
                <h3><Link to={'/routes/' + id}>{title}</Link></h3>
                <p>{distanceKm} км · Старт — {startPoint}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
```

#### `frontend/src/components/Layout.jsx`

```jsx
import { useEffect, useLayoutEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useMatch } from 'react-router-dom'
import { sectionPath } from '../config.js'
import { useSelector } from 'react-redux'
import { selectNewsById } from '../features/news/newsSlice.js'
import { selectRoutesById } from '../features/routes/routesSlice.js'
import { selectUser } from '../features/auth/authSlice.js'
import { selectCartCount } from '../features/cart/cartSlice.js'
import LoadStatus from './LoadStatus.jsx'

// Читает последнее выбранное оформление, если браузер разрешает localStorage.
function readTheme() {
  try {
    return localStorage.getItem('veloclub-theme') === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

// Выводит общую шапку, меню, текущую страницу и подвал.
export default function Layout({ sections, reloadNews, logout }) {
  const user = useSelector(selectUser)
  const count = useSelector(selectCartCount)
  const [logoutError, setLogoutError] = useState(false)
  const [theme, setTheme] = useState(readTheme)
  const [lastViewedId, setLastViewedId] = useState(null)
  const { pathname } = useLocation()
  const articleRoute = useMatch('/news/:id')
  const routeMatch = useMatch('/routes/:id')

  const activePage = sections.items.find((section) => sectionPath(section.slug) === pathname)
  const article = useSelector(selectNewsById(articleRoute?.params.id))
  const route = useSelector(selectRoutesById(routeMatch?.params.id))
  const titles = { '/admin': 'Админ-панель', '/login': 'Вход', '/orders': 'Мои заказы', '/cart': 'Корзина' }
  const pageTitle = titles[pathname] || article?.title || route?.title || activePage?.title ||
    (pathname === '/editor/news' ? 'Редактор новостей' : null) ||
    (articleRoute ? 'Новость' : null)

  // Меняет палитру страницы и запоминает выбор для следующего открытия.
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('veloclub-theme', theme)
    } catch {
      // Цвета меняются и при недоступном localStorage.
    }
  }, [theme])

  // Синхронизирует заголовок вкладки с маршрутом и загруженной публикацией.
  useEffect(() => {
    document.title = pageTitle ? pageTitle + ' · Велоклуб' : 'Велоклуб'
  }, [pageTitle])

  // При переходе на другую страницу возвращает прокрутку к её началу.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  // Переключает светлое и тёмное оформление.
  function toggleTheme() {
    setTheme((current) => current === 'dark' ? 'light' : 'dark')
  }

  return (
    <div className="site">
      <a className="skip-link" href="#main-content">К содержимому</a>
      {/* Шапка и подвал общие для всех маршрутов. Меню приходит из SQLite. */}
      <header className="site-header">
        <div className="wrap header-inner">
          <Link className="wordmark" to="/">
            <span className="club-mark" aria-hidden="true">В</span>
            Велоклуб
          </Link>
          <nav aria-label="Разделы сайта">
            {sections.status === 'ready' ? (
              <ul className="site-nav">
                {sections.items.map(({ slug, title }) => (
                  <li key={slug}>
                    <NavLink to={sectionPath(slug)} end={slug !== 'news' && slug !== 'routes'}>{title}</NavLink>
                  </li>
                ))}
              </ul>
            ) : <LoadStatus resource={sections} pendingText="Загружаем меню…" />}
          </nav>
          <div className="auth-actions">
            {user ? <>
              <span className="badge-role">{user.login} ({user.role})</span>
              {user.role === 'admin' && <Link className="text-link" to="/admin">Админ-панель</Link>}
              <Link className="text-link" to="/orders">Мои заказы</Link>
              <Link className="text-link" to="/cart">Корзина ({count})</Link>
              <button type="button" className="theme-toggle" onClick={async () => {
                setLogoutError(false)
                try { await logout() } catch { setLogoutError(true) }
              }}>Выйти</button>
              {logoutError && <span role="alert">Ошибка выхода</span>}
            </> : <Link className="button button-green" to="/login">Войти</Link>}
            <button type="button" className="theme-toggle" aria-pressed={theme === 'dark'}
              onClick={toggleTheme}>
              Тёмная тема
            </button>
          </div>
        </div>
      </header>
      <main id="main-content" className="wrap main-content" tabIndex={-1}>
        {/* Страницы берут новости из Redux, а контекст хранит последний просмотр. */}
        <Outlet context={{ sections, lastViewedId, setLastViewedId, reloadNews }} />
      </main>
      <footer className="site-footer">
        <div className="wrap footer-inner">
          <Link className="wordmark" to="/">Велоклуб</Link>
          <Link to="/contacts">Как присоединиться к поездке</Link>
        </div>
      </footer>
    </div>
  )
}
```

#### `frontend/src/components/LoadStatus.jsx`

```jsx
// Выводит состояние загрузки и сообщение об ошибке.
export default function LoadStatus({ resource, pendingText = 'Загружаем данные…', onRetry }) {
  if (resource.status === 'loading') return <p className="status" role="status">{pendingText}</p>
  if (resource.error) return (
    <div className="status status-error">
      <p role="alert">{resource.error}</p>
      {onRetry && <button type="button" className="button button-secondary" onClick={onRetry}>Повторить</button>}
    </div>
  )
  return null
}
```

#### `frontend/src/components/NewsCard.jsx`

```jsx
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectCategoryById } from '../features/categories/categoriesSlice.js'
import { formatDate } from '../utils.js'

// Выводит карточку новости и название категории из магазина.
export default function NewsCard({ item, heading: Heading = 'h3', newsSearch }) {
  const category = useSelector(selectCategoryById(item.categoryId))
  return (
    <article className="news-card">
      {item.image && (
        <Link to={'/news/' + item.id} state={{ newsSearch }} aria-label={'Читать новость: ' + item.title}>
          <img className="card-media" src={item.image} width="800" height="450" alt="" loading="lazy" />
        </Link>
      )}
      <div className="card-content">
        <div className="meta">
          {category && <span>{category.name}</span>}
          <time dateTime={item.date}>{formatDate(item.date)}</time>
        </div>
        <Heading className="card-title">
          <Link to={'/news/' + item.id} state={{ newsSearch }}>{item.title}</Link>
        </Heading>
        <p>{item.shortText}</p>
      </div>
    </article>
  )
}
```

#### `frontend/src/components/NewsDetail.jsx`

```jsx
import { useEffect } from 'react'
import { Link, useLocation, useOutletContext, useParams } from 'react-router-dom'
import { formatDate } from '../utils.js'
import LoadStatus from './LoadStatus.jsx'
import { useSelector } from 'react-redux'
import { selectNewsById, selectNewsState } from '../features/news/newsSlice.js'
import { selectCategoryById } from '../features/categories/categoriesSlice.js'

// Выводит полный текст новости, выбранной по адресу.
export default function NewsDetail() {
  const { id } = useParams()
  const { state } = useLocation()
  const { setLastViewedId, reloadNews } = useOutletContext()
  const news = useSelector(selectNewsState)
  const item = useSelector(selectNewsById(id))
  const category = useSelector(selectCategoryById(item?.categoryId))
  const viewedId = item?.id

  // Запоминает открытую публикацию, чтобы вывести ссылку в списке новостей.
  useEffect(() => {
    if (viewedId != null) setLastViewedId(viewedId)
  }, [viewedId, setLastViewedId])

  return (
    <div className="article-layout">
      <Link className="text-link back-link" to={{ pathname: '/news', search: state?.newsSearch }}>
        К списку новостей
      </Link>
      <LoadStatus resource={news} pendingText="Загружаем новость…" onRetry={reloadNews} />
      {news.status === 'idle' && <p>Откройте новость из списка, чтобы загрузить публикации.</p>}
      {!item && news.status === 'ready' && <h1>Новость не найдена</h1>}
      {item && (
        <>
          <article className="article">
            <header className="article-heading">
              <div className="meta">
                {category && <span>{category.name}</span>}
                <time dateTime={item.date}>{formatDate(item.date)}</time>
              </div>
              <h1>{item.title}</h1>
            </header>
            <div className="article-content">
              {item.image && <img src={item.image} alt={item.imageAlt ?? ''} width="800" height="450" />}
              <p>{item.fullText}</p>
            </div>
          </article>
          <aside className="related" aria-labelledby="related-title">
            <h2 id="related-title">Другие новости</h2>
            <ul>
              {news.items.filter((record) => record.id !== item.id).slice(0, 3).map((record) => (
                <li key={record.id}>
                  <Link to={'/news/' + record.id} state={{ newsSearch: state?.newsSearch }}>{record.title}</Link>
                </li>
              ))}
            </ul>
          </aside>
        </>
      )}
    </div>
  )
}
```

#### `frontend/src/components/NewsEditor.jsx`

```jsx
import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { useSelector } from 'react-redux'
import useNewsLoad from '../features/news/useNewsLoad.js'
import { selectCategoriesState } from '../features/categories/categoriesSlice.js'
import { formatDate } from '../utils.js'
import LoadStatus from './LoadStatus.jsx'

// Выводит поля новости и списки вариантов из базы.
function NewsEditorForm({ record, busy, categories, images, onSubmit, onCancel }) {
  const [fields, setFields] = useState(() => ({
    title: record?.title ?? '',
    date: record?.date ?? '',
    categoryId: record?.categoryId?.toString() ?? '',
    shortText: record?.shortText ?? '',
    fullText: record?.fullText ?? '',
    imageId: record?.imageId?.toString() ?? '',
  }))

  // Записывает введённое значение в состояние формы.
  function updateField(event) {
    const { name, value } = event.target
    setFields((current) => ({ ...current, [name]: value }))
  }

  // Передаёт значения формы обработчику сохранения без перезагрузки страницы.
  function submit(event) {
    event.preventDefault()
    onSubmit({ ...fields, categoryId: Number(fields.categoryId), imageId: fields.imageId === '' ? null : Number(fields.imageId) })
  }

  return (
    <form className="editor-form" aria-labelledby="editor-form-title" onSubmit={submit}>
      <h2 id="editor-form-title">{record ? 'Редактирование новости' : 'Новая новость'}</h2>
      <fieldset disabled={busy}>
        <label>
          Заголовок
          <input name="title" value={fields.title} onChange={updateField} required maxLength={160} autoFocus />
        </label>
        <div className="editor-form-row">
          <label>
            Дата
            <input type="date" name="date" value={fields.date} onChange={updateField} required />
          </label>
          <label>
            Категория
            <select name="categoryId" value={fields.categoryId} onChange={updateField} required>
              <option value="">Выберите категорию</option>
              {categories.map(({ id, name }) => (
                <option key={id} value={id}>{name}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Иллюстрация
          <select name="imageId" value={fields.imageId} onChange={updateField} disabled={images.status !== 'ready'}>
            <option value="">Без иллюстрации</option>
            {images.items.map(({ id, altText }) => <option key={id} value={id}>{altText}</option>)}
          </select>
        </label>
        <LoadStatus resource={images} pendingText="Загружаем иллюстрации…" />
        <label>
          Краткий текст
          <textarea name="shortText" rows={3} value={fields.shortText} onChange={updateField} required maxLength={500} />
        </label>
        <label>
          Полный текст
          <textarea name="fullText" rows={6} value={fields.fullText} onChange={updateField} required maxLength={8000} />
        </label>
        <div className="editor-actions">
          <button className="button button-green" type="submit">{busy ? 'Сохраняем…' : 'Сохранить'}</button>
          <button className="button button-secondary" type="button" onClick={onCancel}>Отмена</button>
        </div>
      </fieldset>
    </form>
  )
}

// Выводит редактор и список сохранённых новостей.
export default function NewsEditor({ images, onSave, onDelete }) {
  const { reloadNews } = useOutletContext()
  const news = useNewsLoad()
  const categories = useSelector(selectCategoriesState)
  const options = categories.items.filter(({ scope }) => scope === 'news' || scope === null)
  const [editor, setEditor] = useState(null)
  const [confirmId, setConfirmId] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  // Открывает форму новой или существующей новости.
  function startEditing(record) {
    setMessage('')
    setError('')
    setEditor({ record })
  }

  // Закрывает форму и сбрасывает сообщение об ошибке.
  function cancelEditing() {
    setEditor(null)
    setError('')
  }

  // Показывает подтверждение перед удалением.
  function confirmRemoval(id) {
    setConfirmId(id)
    setError('')
    setMessage('')
  }

  // Закрывает подтверждение без удаления.
  function cancelRemoval() {
    setConfirmId(null)
    setError('')
  }

  // Сохраняет форму через API и показывает результат операции.
  async function save(fields) {
    if (busy) return
    setBusy(true)
    setMessage('')
    setError('')
    try {
      await onSave(fields, editor.record?.id)
      setMessage(editor.record ? 'Изменения сохранены.' : 'Новость добавлена.')
      setEditor(null)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  // Отправляет подтверждённое удаление и обновляет список после ответа сервера.
  async function remove(id) {
    if (busy) return
    setBusy(true)
    setMessage('')
    setError('')
    try {
      await onDelete(id)
      setConfirmId(null)
      setMessage('Новость удалена.')
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="editor-layout">
      <Link className="text-link back-link" to="/news">К списку новостей</Link>
      <header className="page-heading page-tools">
        <h1>Редактор новостей</h1>
        <button className="button button-green" type="button" onClick={() => startEditing(null)}
          disabled={news.status !== 'ready' || categories.status !== 'ready' || !!editor || confirmId !== null || busy}>
          Добавить новость
        </button>
      </header>

      {message && <p className="editor-message" role="status">{message}</p>}
      {editor && (
        <NewsEditorForm record={editor.record} busy={busy} categories={options} images={images}
          onSubmit={save} onCancel={cancelEditing} />
      )}
      {error && <p className="editor-message status-error" role="alert">{error}</p>}

      <section aria-labelledby="saved-news-title">
        <h2 id="saved-news-title">Публикации</h2>
        <LoadStatus resource={news} pendingText="Загружаем новости…" onRetry={reloadNews} />
        {categories.error && <LoadStatus resource={categories} />}
        {news.status === 'ready' && news.items.length === 0 && <p className="status">Публикаций пока нет.</p>}
        {news.items.length > 0 && (
          <ul className="editor-list">
            {news.items.map((item) => (
              <li className="editor-record" key={item.id}>
                <div className="editor-record-row">
                  <div className="editor-record-info">
                    <div className="meta">
                      <time dateTime={item.date}>{formatDate(item.date)}</time>
                      <span>{categories.items.find(({ id }) => id === item.categoryId)?.name}</span>
                    </div>
                    <Link className="text-link" to={'/news/' + item.id}>{item.title}</Link>
                  </div>
                  {confirmId !== item.id && (
                    <div className="editor-actions">
                      <button className="button button-secondary" type="button" onClick={() => startEditing(item)}
                        disabled={categories.status !== 'ready' || !!editor || confirmId !== null || busy}>Изменить</button>
                      <button className="button button-danger" type="button" disabled={!!editor || confirmId !== null || busy}
                        onClick={() => confirmRemoval(item.id)}>
                        Удалить
                      </button>
                    </div>
                  )}
                </div>
                {confirmId === item.id && (
                  <div className="editor-confirm" role="group" aria-label="Подтверждение удаления">
                    <p>Удалить эту публикацию из списка и базы данных?</p>
                    <div className="editor-actions">
                      <button className="button button-danger" type="button" disabled={busy}
                        onClick={() => remove(item.id)}>{busy ? 'Удаляем…' : 'Да, удалить'}</button>
                      <button className="button button-secondary" type="button" disabled={busy}
                        onClick={cancelRemoval}>Отмена</button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
```

#### `frontend/src/components/NewsList.jsx`

```jsx
import { Link, useLocation, useOutletContext, useSearchParams } from 'react-router-dom'
import LoadStatus from './LoadStatus.jsx'
import NewsCard from './NewsCard.jsx'
import { useSelector } from 'react-redux'
import { selectUser } from '../features/auth/authSlice.js'
import { selectNewsById } from '../features/news/newsSlice.js'
import useNewsLoad from '../features/news/useNewsLoad.js'
import { selectCategoriesState } from '../features/categories/categoriesSlice.js'

// Приводит введённый текст и текст новости к одному виду для поиска.
function normalize(text) {
  return text.trim().toLocaleLowerCase('ru').replace(/ё/g, 'е')
}

// Выводит поиск, категории и список новостей из магазина.
export default function NewsList() {
  const { sections, lastViewedId, reloadNews } = useOutletContext()
  const { search } = useLocation()
  const [params, setParams] = useSearchParams()
  const user = useSelector(selectUser)
  const news = useNewsLoad()
  const categories = useSelector(selectCategoriesState)
  const options = categories.items.filter(({ scope, id }) =>
    scope === 'news' || news.items.some((item) => item.categoryId === id))
  const section = sections.items.find(({ slug }) => slug === 'news')
  const viewed = useSelector(selectNewsById(lastViewedId))
  const query = params.get('q') ?? ''
  const selected = params.get('category')
  const category = options.find(({ id, code }) => selected === String(id) || (code && selected === code))
  const categoryId = category ? String(category.id) : ''
  const hasFilters = Boolean(query || category)
  const terms = normalize(query).split(/\s+/).filter(Boolean)

  // Отбирает записи из Redux по категории и всем словам поисковой строки.
  const filtered = news.items.filter((item) => {
    if (category && item.categoryId !== category.id) return false
    const text = normalize([item.title, item.shortText, item.fullText].join(' '))
    return terms.every((term) => text.includes(term))
  })

  // Сохраняет значение фильтра в URL, чтобы его можно было восстановить после перехода.
  function updateFilter(name, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setParams(next, { replace: true })
  }

  // Снимает все ограничения поиска.
  function resetFilters() {
    setParams({}, { replace: true })
  }

  return (
    <>
      <header className="page-heading page-tools">
        <div>
          <h1>{section?.title ?? 'Новости и события'}</h1>
          {section && <p>{section.blocks.find(({ key }) => key === 'intro')?.body}</p>}
        </div>
        {user?.role === 'admin' && <Link className="button button-secondary" to="/editor/news">Редактор новостей</Link>}
      </header>
      {viewed && (
        <p className="recent-news">Вы смотрели{' '}
          <Link to={'/news/' + viewed.id} state={{ newsSearch: search }}>{viewed.title}</Link>
        </p>
      )}
      <div className={hasFilters ? 'news-filters has-filters' : 'news-filters'}
        role="search" aria-label="Поиск и фильтр новостей">
        <label>
          Поиск по новостям
          <input type="search" value={query} placeholder="Введите слово или фразу"
            onChange={(event) => updateFilter('q', event.target.value)} />
        </label>
        <label>
          Категория
          <select value={categoryId} onChange={(event) => updateFilter('category', event.target.value)}>
            <option value="">Все категории</option>
            {options.map(({ id, name }) => (
              <option key={id} value={id}>{name}</option>
            ))}
          </select>
        </label>
        {hasFilters && (
          <button type="button" className="button button-secondary" onClick={resetFilters}>
            Сбросить
          </button>
        )}
      </div>
      <section aria-label="Публикации">
        <LoadStatus resource={news} pendingText="Загружаем новости…" onRetry={reloadNews} />
        {categories.error && <LoadStatus resource={categories} />}
        {news.status === 'ready' && (
          <>
            <p className="result-count" role="status">
              {filtered.length > 0 ? 'Найдено: ' + filtered.length : 'Подходящих публикаций нет.'}
            </p>
            <div className="tile-grid">
              {filtered.map((item) => <NewsCard key={item.id} item={item} heading="h2" newsSearch={search} />)}
            </div>
          </>
        )}
      </section>
    </>
  )
}
```

#### `frontend/src/components/RouteDetail.jsx`

```jsx
import { Link, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectRoutesById, selectRoutesState } from '../features/routes/routesSlice.js'
import { selectCategoryById } from '../features/categories/categoriesSlice.js'
import LoadStatus from './LoadStatus.jsx'

// Выводит параметры, описание и рекомендации выбранного маршрута.
export default function RouteDetail() {
  const { id } = useParams()
  const routes = useSelector(selectRoutesState)
  const route = useSelector(selectRoutesById(id))
  const category = useSelector(selectCategoryById(route?.categoryId))

  return (
    <div className="article-layout">
      <Link to="/routes" className="text-link back-link">К списку маршрутов</Link>
      <LoadStatus resource={routes} pendingText="Загружаем маршрут…" />
      {!route && routes.status === 'ready' && <h1>Маршрут не найден</h1>}
      {route && (
        <article className="route-detail">
          <header className="page-heading">
            <h1>{route.title}</h1>
            <p>{route.distanceKm} км · Старт — {route.startPoint}{category && ' · ' + category.name}</p>
          </header>
          <section className="content-card">
            <h2>Описание маршрута</h2>
            <p>{route.description}</p>
          </section>
          <section className="content-card">
            <h2>Что учесть перед выездом</h2>
            <p>{route.details}</p>
          </section>
        </article>
      )}
    </div>
  )
}
```

#### `frontend/src/components/RoutesPage.jsx`

```jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectRoutesState } from '../features/routes/routesSlice.js'
import { selectCategoriesState } from '../features/categories/categoriesSlice.js'
import LoadStatus from './LoadStatus.jsx'

// Выводит маршруты из магазина и фильтрует их по категории из базы.
export default function RoutesPage() {
  const routes = useSelector(selectRoutesState)
  const categories = useSelector(selectCategoriesState)
  const [categoryId, setCategoryId] = useState(null)
  const options = categories.items.filter(({ id, scope }) =>
    scope === 'routes' || routes.items.some((route) => route.categoryId === id))
  const items = categoryId === null ? routes.items : routes.items.filter((route) => route.categoryId === categoryId)

  // Меняет категорию и обновляет видимый список маршрутов.
  function filterRoutes(id) {
    setCategoryId(id)
  }

  return (
    <>
      <header className="page-heading">
        <h1>Маршруты</h1>
        <p>Подберите маршрут по дистанции, месту старта и уровню подготовки.</p>
      </header>
      <section className="catalog-filter" aria-label="Категории маршрутов">
        <button type="button" className="button button-secondary" aria-pressed={categoryId === null}
          onClick={() => filterRoutes(null)}>Все маршруты</button>
        {options.map(({ id, name }) => (
          <button key={id} type="button" className="button button-secondary" aria-pressed={categoryId === id}
            onClick={() => filterRoutes(id)}>{name}</button>
        ))}
        <LoadStatus resource={categories} pendingText="Загружаем категории…" />
      </section>
      <section aria-label="Список маршрутов">
        <LoadStatus resource={routes} pendingText="Загружаем маршруты…" />
        {routes.status === 'ready' && (
          <>
            <p className="result-count" role="status">{items.length ? 'Найдено: ' + items.length : 'Маршрутов в этой категории пока нет.'}</p>
            <div className="tile-grid">
              {items.map((route) => (
                <article key={route.id} className="content-card">
                  <p className="meta">{route.distanceKm} км · {options.find(({ id }) => id === route.categoryId)?.name}</p>
                  <h2><Link className="text-link" to={'/routes/' + route.id}>{route.title}</Link></h2>
                  <p>Старт — {route.startPoint}</p>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </>
  )
}
```

#### `frontend/src/components/SectionPage.jsx`

```jsx
import { Link, useOutletContext } from 'react-router-dom'
import LoadStatus from './LoadStatus.jsx'

// Выводит текстовые блоки текущего раздела.
export default function SectionPage({ slug }) {
  const { sections } = useOutletContext()
  const section = sections.items.find((item) => item.slug === slug)

  if (!section) return sections.status === 'ready'
    ? <h1>Раздел не найден</h1>
    : <LoadStatus resource={sections} />

  const intro = section.blocks.find((block) => block.key === 'intro')
  return (
    <>
      <header className="page-heading">
        <h1>{section.title}</h1>
        {intro && <p>{intro.body}</p>}
      </header>
      {/* Один шаблон выводит текстовые блоки и, при наличии, изображения раздела. */}
      <div className="tile-grid">
        {section.blocks.filter(({ key }) => key !== 'intro').map(({ key, title, body }) => (
          <section className="content-card" key={key}>
            <h2>{title}</h2>
            <p>{body}</p>
          </section>
        ))}
      </div>
      {section.images.length > 0 && (
        <div className="tile-grid">
          {section.images.map(({ id, path, altText, caption }) => (
            <figure key={id} className="gallery-card">
              <img className="card-media" src={path} alt={altText} width="800" height="450" loading="lazy" />
              <figcaption>{caption}</figcaption>
            </figure>
          ))}
        </div>
      )}
      {slug === 'contacts' && <Link className="button button-green" to="/news">Открыть анонсы заездов</Link>}
    </>
  )
}
```

#### `frontend/src/styles.css`

```css
:root {
  font-family: "Segoe UI", Arial, sans-serif;
  line-height: 1.55;
  color: #122d25;
  background: #f6f7ef;
}

*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; }
img { display: block; max-width: 100%; height: auto; }
a { color: inherit; }
button, input, select, textarea { font: inherit; }
h1, h2, h3, p, ul, figure { margin-top: 0; }
h1, h2, h3 { line-height: 1.12; }
h1 { font-size: 2.6rem; margin-bottom: 0.8rem; }
h2 { font-size: 1.75rem; margin-bottom: 0.55rem; }
h3 { font-size: 1.2rem; margin-bottom: 0.55rem; }

:focus { outline: 3px solid #a47925; outline-offset: 3px; }

.wrap {
  max-width: 78rem;
  width: 100%;
  margin-right: auto;
  margin-left: auto;
  padding-right: 1.15rem;
  padding-left: 1.15rem;
}

.site { display: flex; flex-direction: column; min-height: 100vh; }
.site-header { background: #fff; border-bottom: 1px solid #d7ded3; }
.header-inner { padding-top: 0.8rem; padding-bottom: 0.8rem; }
.wordmark {
  display: inline-flex;
  align-items: center;
  text-decoration: none;
  font-size: 1.2rem;
  font-weight: 750;
  letter-spacing: -0.035em;
}
.club-mark {
  display: inline-block;
  width: 2rem;
  margin-right: 0.6rem;
  padding: 0.13rem 0;
  border-radius: 0.25rem;
  text-align: center;
  background: #dae983;
  color: #182f26;
  line-height: 1.55;
}
.site-nav { padding: 0; margin: 0.55rem 0 0; list-style: none; }
.site-nav li { display: inline-block; margin-right: 0.25rem; }
.site-nav a {
  display: block;
  padding: 0.5rem 0.6rem;
  border-radius: 0.25rem;
  color: #354b42;
  font-size: 0.94rem;
  font-weight: 600;
  text-decoration: none;
}
.site-nav a:hover, .site-nav a[aria-current="page"] {
  color: #162e25;
  background: #e8edda;
}
.skip-link {
  position: absolute;
  top: 0;
  left: 0.75rem;
  z-index: 1;
  padding: 0.65rem;
  background: #fff;
  transform: translateY(-120%);
}
.skip-link:focus { transform: translateY(0); }

.main-content { flex: 1 0 auto; padding-top: 1.5rem; padding-bottom: 3.5rem; }
.site-footer { padding: 1.35rem 0; background: #172e26; color: #eaf0e4; }
.footer-inner { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; }
.footer-inner > * { margin-right: 0.7rem; margin-bottom: 0.3rem; }

.hero {
  overflow: hidden;
  border-radius: 0.7rem;
  background: #172e26;
  color: #f5f8ee;
}
.hero-copy { padding: 1.9rem 1.4rem; }
.hero h1 {
  margin: 0 0 1.15rem;
  font-size: 3rem;
  font-size: clamp(2.5rem, 5.9vw, 5.1rem);
  font-weight: 800;
  letter-spacing: -0.045em;
  line-height: 0.99;
}
.hero-copy p { max-width: 27rem; margin-bottom: 1.6rem; color: #e1e9dc; }
.hero-media { width: 100%; }
.hero-actions { margin-bottom: -0.4rem; }

.button {
  display: inline-block;
  min-height: 2.75rem;
  margin: 0 0.35rem 0.4rem 0;
  border: 1px solid transparent;
  padding: 0.55rem 0.95rem;
  border-radius: 0.3rem;
  font-weight: 700;
  text-decoration: none;
}
.button-primary { background: #dae983; color: #182f26; }
.button-primary:hover { background: #e9f3ad; }
.button-outline { border-color: #9ba99c; color: #f5f8ee; }
.button-outline:hover { background: #2b473a; }
.button-green { background: #244637; color: #fff; }
.button-green:hover { background: #365a49; }

.home-section { margin-top: 3rem; }
.section-heading { margin-bottom: 1.1rem; }
.section-heading h2 { font-size: 2rem; letter-spacing: -0.045em; }
.section-heading p, .page-heading p { max-width: 40rem; margin-bottom: 0.65rem; color: #3d554a; }
.text-link { font-weight: 700; text-underline-offset: 0.2em; }
.text-link:hover, .card-title a:hover, .article-layout li a:hover { color: #365b26; }

.page-heading { margin: 1rem 0 1.8rem; }
.page-heading h1, .article-heading h1 { letter-spacing: -0.055em; overflow-wrap: break-word; }
.page-heading p { font-size: 1.07rem; }

.news-card, .content-card, .gallery-card {
  min-width: 0;
  margin: 0 0 1rem;
  border: 1px solid #d6ded2;
  border-radius: 0.45rem;
  overflow: hidden;
  background: #fff;
}
.card-media { width: 100%; }
.card-content, .content-card { padding: 1.1rem 1.2rem 1.25rem; }
.card-title {
  margin: 0.7rem 0 0.55rem;
  font-size: 1.2rem;
  overflow-wrap: break-word;
}
.card-title a { text-decoration: none; }
.card-title a:hover { text-decoration: underline; }
.news-card p, .content-card p { margin: 0; color: #384c43; overflow-wrap: break-word; }
.content-card h2 { font-size: 1.3rem; }
.gallery-card figcaption { padding: 0.85rem 1.05rem; font-weight: 650; }
.meta { color: #415a4c; font-size: 0.9rem; font-weight: 650; }
.meta > * { display: inline-block; margin: 0 0.65rem 0.15rem 0; }
.meta > time { color: #53635d; font-weight: 500; }

.route-list { padding: 0; list-style: none; }
.route-list > * {
  margin: 0;
  padding: 1.1rem 0.5rem;
  border: 0;
  border-top: 1px solid #cbd5c9;
  border-radius: 0;
  background: transparent;
}
.route-list > :last-child { border-bottom: 1px solid #cbd5c9; }
.route-list h3 { margin-bottom: 0.35rem; }
.route-list p { margin-bottom: 0; color: #384c43; }
.home-routes .route-list { margin-bottom: 0; }

.article-layout { max-width: 57rem; margin: 0 auto; }
.back-link { display: inline-block; margin: 0.7rem 0 1.2rem; }
.article-heading .meta { margin-bottom: 0.6rem; }
.article-content img { margin: 1.3rem 0; border-radius: 0.45rem; }
.article-content p { max-width: 45rem; font-size: 1.13rem; white-space: pre-wrap; overflow-wrap: break-word; }
.related { margin-top: 2rem; border-top: 1px solid #cbd5c9; padding-top: 1.1rem; }
.related ul { padding-left: 1.2rem; }
.related li { margin-bottom: 0.4rem; }

.status { margin: 0 0 1rem; padding: 0.55rem 0; }
.status-error { color: #8a2925; }
.recent-news { overflow-wrap: break-word; }

/* Базовый блочный поток выше сохраняется без Grid. */
@supports (display: grid) {
  .tile-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.05rem; }
  .tile-grid > * { margin-bottom: 0; }

  @media (min-width: 38rem) {
    .tile-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (min-width: 60rem) {
    .tile-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .hero { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); }
    .hero-copy { align-self: center; }
    .hero-visual { position: relative; min-height: 27rem; }
    .hero-media { position: absolute; height: 100%; object-fit: cover; object-position: 55% center; }
  }
}

@media (min-width: 38rem) {
  .wrap { padding-right: 1.6rem; padding-left: 1.6rem; }
  .section-heading { display: flex; justify-content: space-between; align-items: baseline; }
  .hero-copy { padding: 2.4rem; }
  .route-list > * { padding-right: 0.85rem; padding-left: 0.85rem; }
}

@media (min-width: 62rem) {
  .header-inner { display: flex; justify-content: space-between; align-items: center; }
  .site-nav { margin-top: 0; }
  .main-content { padding-top: 2rem; }
  .page-heading h1, .article-heading h1 { font-size: 3.65rem; }
}

.theme-toggle {
  min-height: 2.45rem;
  margin-top: 0.55rem;
  padding: 0.35rem 0.7rem;
  border: 1px solid #aab8aa;
  border-radius: 0.3rem;
  background: transparent;
  color: inherit;
  font-size: 0.9rem;
  font-weight: 650;
  cursor: pointer;
}
.theme-toggle:hover { background: #e8edda; }
.button { cursor: pointer; }
.button-secondary { background: #fff; border-color: #a7b6a7; color: #203d31; }
.button-secondary:hover { background: #e8edda; }
.button-danger { background: #fff; border-color: #bb8d87; color: #8a2925; }
.button-danger:hover { background: #f9edeb; }
.button:disabled { cursor: default; opacity: 0.58; }

.news-filters, .editor-form {
  margin: 0 0 1.15rem;
  padding: 1rem;
  border: 1px solid #d6ded2;
  border-radius: 0.45rem;
  background: #fff;
}
.news-filters label, .editor-form label {
  display: block;
  min-width: 0;
  font-weight: 650;
}
.news-filters label + label, .editor-form label, .news-filters .button { margin-top: 0.7rem; }
.news-filters input, .news-filters select, .editor-form input, .editor-form select, .editor-form textarea {
  display: block;
  width: 100%;
  min-width: 0;
  min-height: 2.75rem;
  margin-top: 0.28rem;
  border: 1px solid #a7b6a7;
  border-radius: 0.3rem;
  padding: 0.5rem 0.65rem;
  background: #fff;
  color: #122d25;
  font-weight: 400;
}
.editor-form textarea { resize: vertical; }
.result-count { margin-bottom: 0.9rem; color: #415a4c; }
.page-tools .button { flex-shrink: 0; }

.editor-layout { max-width: 59rem; margin: 0 auto; }
.editor-layout .page-heading { margin-top: 0; }
.editor-form fieldset { min-width: 0; padding: 0; margin: 0; border: 0; }
.editor-form .status { margin: 0; padding-bottom: 0; }
.editor-form .editor-actions { margin-top: 0.9rem; }
.editor-message {
  margin-bottom: 1rem;
  padding: 0.7rem 0.9rem;
  border-left: 3px solid currentColor;
  background: #e8edda;
}
.editor-message.status-error { background: #f8e8e5; }
.editor-list { padding: 0; list-style: none; }
.editor-record { padding: 0.9rem 0; border-bottom: 1px solid #cbd5c9; }
.editor-record:first-child { border-top: 1px solid #cbd5c9; }
.editor-record .text-link { overflow-wrap: break-word; }
.editor-record-info { min-width: 0; margin-bottom: 0.35rem; }
.editor-confirm { margin-top: 0.55rem; padding: 0.75rem; background: #f8e8e5; }
.editor-confirm p { margin-bottom: 0.5rem; }

@media (min-width: 40rem) {
  .page-tools, .editor-record-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.9rem;
  }
  .editor-record-row .editor-actions { flex-shrink: 0; }
}

@supports (display: grid) {
  @media (min-width: 40rem) {
    .news-filters, .editor-form-row {
      display: grid;
      grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
      align-items: end;
      gap: 0.9rem;
    }
    .news-filters.has-filters { grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) auto; }
    .news-filters label + label, .news-filters .button { margin: 0; }
    .editor-form-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
}

@media (min-width: 62rem) {
  .theme-toggle { flex-shrink: 0; margin: 0 0 0 0.5rem; }
}

/* Дополнительная палитра применяется корневым атрибутом, заданным React. */
:root[data-theme="dark"] { color-scheme: dark; color: #edf3e9; background: #14221d; }
[data-theme="dark"] .site-header,
[data-theme="dark"] .news-card,
[data-theme="dark"] .content-card,
[data-theme="dark"] .gallery-card,
[data-theme="dark"] .news-filters,
[data-theme="dark"] .editor-form { background: #1d3128; border-color: #455b50; }
[data-theme="dark"] .site-nav a,
[data-theme="dark"] .section-heading p,
[data-theme="dark"] .page-heading p,
[data-theme="dark"] .news-card p,
[data-theme="dark"] .content-card p,
[data-theme="dark"] .route-list p { color: #c9dbd0; }
[data-theme="dark"] .site-nav a[aria-current="page"],
[data-theme="dark"] .site-nav a:hover,
[data-theme="dark"] .theme-toggle:hover,
[data-theme="dark"] .theme-toggle[aria-pressed="true"] { background: #dae983; color: #182f26; }
[data-theme="dark"] .meta,
[data-theme="dark"] .meta time,
[data-theme="dark"] .result-count { color: #b9d2c4; }
[data-theme="dark"] .text-link:hover,
[data-theme="dark"] .card-title a:hover,
[data-theme="dark"] .article-layout li a:hover { color: #dae983; }
[data-theme="dark"] .route-list > *,
[data-theme="dark"] .related,
[data-theme="dark"] .editor-record { border-color: #455b50; }
[data-theme="dark"] .button-secondary,
[data-theme="dark"] .news-filters input,
[data-theme="dark"] .news-filters select,
[data-theme="dark"] .editor-form input,
[data-theme="dark"] .editor-form select,
[data-theme="dark"] .editor-form textarea { background: #14221d; border-color: #789184; color: #edf3e9; }
[data-theme="dark"] .button-secondary:hover { background: #2d473a; }
[data-theme="dark"] .button-green { background: #dae983; color: #182f26; }
[data-theme="dark"] .button-green:hover { background: #e9f3ad; }
[data-theme="dark"] .button-danger { background: #332322; border-color: #b5827a; color: #ffd2cb; }
[data-theme="dark"] .button-danger:hover { background: #523130; }
[data-theme="dark"] .editor-message { background: #304337; }
[data-theme="dark"] .editor-confirm,
[data-theme="dark"] .editor-message.status-error { background: #412825; }
[data-theme="dark"] .status-error { color: #ffc4ba; }
[data-theme="dark"] .skip-link { background: #dae983; color: #182f26; }

.catalog-filter {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  margin-bottom: 0.8rem;
}
.catalog-filter .status { flex-basis: 100%; }
.catalog-filter .button[aria-pressed="true"] { background: #244637; color: #fff; }
.content-card .meta { margin-bottom: 0.45rem; }
.route-detail .content-card { margin-bottom: 1rem; }

.gallery-image-button {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: zoom-in;
}
.gallery-image-button:focus { outline-offset: -5px; }
.gallery-photo figcaption { font-weight: 400; }
.gallery-photo h2 { margin: 0.35rem 0; font-size: 1.2rem; }
.gallery-photo p { margin: 0; }
.gallery-dialog:not([open]) { display: none; }
.gallery-dialog {
  position: fixed;
  inset: 0;
  width: 92%;
  max-width: 62rem;
  max-height: 92vh;
  margin: auto;
  padding: 0;
  overflow: auto;
  border: 1px solid #a7b6a7;
  border-radius: 0.5rem;
  color: #122d25;
  background: #fff;
}
.gallery-dialog::backdrop { background: rgba(15, 29, 24, 0.82); }
.gallery-dialog-content { padding: 1rem; }
.gallery-dialog-heading { margin-bottom: 0.65rem; }
.gallery-dialog-heading h2 { overflow-wrap: break-word; }
.gallery-dialog-image { width: 100%; max-height: 67vh; object-fit: contain; }
.gallery-dialog-content p { margin: 0.65rem 0 0; }
[data-theme="dark"] .catalog-filter .button[aria-pressed="true"] { background: #dae983; color: #182f26; }
[data-theme="dark"] .gallery-dialog { background: #1d3128; border-color: #455b50; color: #edf3e9; }

/* Аккаунт и магазин */
.header-inner, .auth-actions, .cart-item, .cart-total {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.8rem;
}
.header-inner, .cart-item { justify-content: space-between; }
.header-inner nav { order: 3; width: 100%; }
.header-inner .site-nav, .auth-actions .theme-toggle { margin: 0; }
.auth-actions { font-size: 0.92rem; }
.auth-actions .button { padding: 0.4rem 1rem; }
.badge-role {
  display: inline-block;
  background: #e7efcf;
  color: #234733;
  padding: 0.25rem 0.7rem;
  border-radius: 1.5rem;
  font-weight: 600;
}
.login-form { max-width: 30rem; margin: 2rem auto; }
.product-card { display: flex; flex-direction: column; gap: 0.6rem; }
.product-card h2, .product-card .meta { margin: 0; }
.product-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-top: auto;
  padding-top: 0.7rem;
}
.product-actions > :last-child { margin: 0 0 0 auto; }
.cart-item > .button { margin: 0; }
.shop-notice {
  position: fixed;
  z-index: 5;
  bottom: 1rem;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 1rem;
  width: max-content;
  max-width: 95vw;
  padding: 0.65rem 1rem;
  border-radius: 0.6rem;
  color: #fff;
  background: #244637;
  box-shadow: 0 3px 18px #0003;
}
.shop-notice button { color: inherit; background: none; border: 0; cursor: pointer; font-size: 1.4rem; }
.product-art {
  width: 100%;
  aspect-ratio: 3 / 2;
  display: grid;
  place-items: center;
  border-radius: 0.45rem;
  object-fit: cover;
  background: #e7efcf;
  color: #244637;
}
.product-art.training { background: #ffe4c3; color: #82421c; }
.product-art.rental { background: #d7ebed; color: #1e515c; }
.product-art svg { width: 7rem; }
.price, .cart-total { font-size: 1.25rem; }
.cart-total { justify-content: flex-end; margin: 1.2rem 0; }
.cart-item, .order-card { margin-bottom: 0.85rem; overflow-wrap: anywhere; }
.cart-item {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(8rem, auto) auto;
  gap: 1.4rem;
  font-variant-numeric: tabular-nums;
}
.cart-quantity {
  display: grid;
  grid-template-columns: 2.75rem 3rem 2.75rem;
  align-items: center;
  text-align: center;
}
.cart-quantity .button { margin: 0; padding: 0; height: 2.75rem; }
.cart-item > strong { text-align: right; white-space: nowrap; }
@media (max-width: 48rem) {
  .cart-item { grid-template-columns: 1fr auto; gap: 0.8rem; }
  .cart-item > div:first-child { grid-column: 1 / -1; }
  .cart-item > button { grid-column: 1 / -1; justify-self: end; }
}
@media (max-width: 23rem) {
  .cart-item { grid-template-columns: 1fr; }
  .cart-item > strong { text-align: left; }
  .cart-item > button { justify-self: start; }
}
[data-theme="dark"] .badge-role { background: #354e39; color: #dae983; }
[data-theme="dark"] .product-art { filter: brightness(0.85); }
[data-theme="dark"] .order-card select { background: #14221d; color: #edf3e9; }
@media (max-width: 40rem) {
  .auth-actions { gap: 0.55rem; }
  .cart-total { justify-content: space-between; }
  .login-form h1 { font-size: 2rem; }
}

.photo-preview { max-height: 16rem; margin-top: 0.6rem; border-radius: 0.45rem; object-fit: contain; }
.editor-form input[type="file"] { max-width: 100%; }
.editor-form input::file-selector-button {
  margin-right: 0.75rem;
  padding: 0.45rem 0.8rem;
  border: none;
  border-radius: 0.3rem;
  color: #182f26;
  background: #dae983;
  cursor: pointer;
}
```

<a id="config"></a>

## 7. Конфигурация и окружение

Файл `.env.example` в проекте отсутствует. Обе переменные задаёт Compose. Настройки SQLite являются PHP-константами в разделе 4. Реальные учётные данные для запуска сайта не нужны.

| Переменная | Значение | Назначение |
|---|---|---|
| TZ | `Europe/Moscow` | Часовой пояс web |
| NEWS_SOURCE | `http://web/api/news.php` | Источник чтения публикаций для JSON Server. Если переменная не задана, используется json-server/db.json |

**Зависимости и команды.** PHP требует PDO с драйвером SQLite. Python в работе сайта не участвует, requirements.txt в проекте отсутствует. При запуске через Compose зависимости берутся из образа, локальной сборки Redux и архива JSON Server. На хосте устанавливать npm-пакеты не требуется.

- Для запуска использовать `docker compose up -d`. Внутри web Supervisor выполняет `npm run dev -- --host 0.0.0.0 --port 5173`. В контейнере JSON Server запускается `node /app/server.cjs`.
- Для проверки сборки на работающем стенде выполнить `docker compose exec -w /var/www/frontend web npm run build`. Vite создаст каталог dist. Скрипт `npm run preview` предназначен для просмотра сборки. Штатный показ курсовой выполняется через Compose.
- Для загрузки образа вместо docker load доступны сценарии `./scripts/load-image.ps1` и `bash scripts/load-image.sh`. Конфигурация контейнеров приведена в разделе 3.

### Манифесты, Vite, данные автономного запуска и служебные файлы

#### `.gitattributes`

```text
* text=auto
*.sh text eol=lf
```

#### `.gitignore`

```text
# Зависимости и сборка фронтенда
node_modules/
dist/
coverage/
.vite/
*.log

# Локальные настройки и файлы редакторов
.env
.env.*
!.env.example
.idea/
.vscode/
.DS_Store
Thumbs.db
~$*.docx

# Рабочая база, журналы SQLite и учётные данные клиента БД
/backend/data/*.db
/backend/data/*.db-*
/backend/data/*.sqlite
/backend/data/*.sqlite-*
/backend/data/*.sqlite3
/backend/data/*.sqlite3-*
/backend/data/db-auth.json

# Архив учебного Docker-образа и архивы передачи
*.tar
*.tar.gz
*.tgz
!/json-server/dependencies.tgz
*.zip
*.rar
```

#### `backend/composer.json`

```json
{
  "name": "mivlgu/webdev-backend",
  "description": "Учебный PHP-бэкенд",
  "require": {
    "php": ">=8.3"
  }
}
```

#### `frontend/package.json`

```json
{
  "name": "mivlgu-webdev-frontend",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@reduxjs/toolkit": "2.16.0",
    "axios": "^1.7.9",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-redux": "9.3.1",
    "react-router-dom": "^6.28.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.4",
    "vite": "^5.4.11"
  }
}
```

#### `frontend/vite.config.js`

```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react()],
  // Учебный образ берёт официальные библиотеки из локальной сборки без npm install.
  resolve: {
    alias: {
      "@reduxjs/toolkit": fileURLToPath(new URL("./src/vendor/redux-lab/redux-toolkit.mjs", import.meta.url)),
      "react-redux": fileURLToPath(new URL("./src/vendor/redux-lab/react-redux.mjs", import.meta.url)),
    },
  },
  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
    watch: {
      usePolling: true,
      interval: 300,
    },
    proxy: {
      "/news-data": {
        target: "http://json-server:3001",
        rewrite: (path) => path.replace(/^\/news-data/, ""),
      },
      "/api": {
        target: "http://127.0.0.1",
        changeOrigin: true,
      },
    },
  },
});
```

#### `json-server/db.json`

```json
{
  "news": [
    {
      "id": "1",
      "category": "rides",
      "title": "Открытие сезона: клубный заезд по набережной",
      "date": "2026-04-12",
      "image": "/images/news1.jpg",
      "shortText": "Традиционный заезд откроет велосезон. Маршрут 35 км, старт от клубного дома в 10:00.",
      "fullText": "Традиционный клубный заезд откроет велосезон. Маршрут протяжённостью 35 км пройдёт по набережной и лесной дороге. Старт от клубного дома в 10:00, на маршруте предусмотрены две остановки с горячим чаем. Участие бесплатное, обязательны шлем и исправный велосипед. Для новичков подготовлена группа с пониженным темпом."
    },
    {
      "id": "2",
      "category": "training",
      "title": "Вечерние тренировки по вторникам и четвергам",
      "date": "2026-05-03",
      "image": "/images/news2.jpg",
      "shortText": "Группа здоровья и техники езды собирается дважды в неделю на стадионе.",
      "fullText": "Дважды в неделю на стадионе собирается тренировочная группа. Занятия включают разминку, работу над техникой педалирования, езду в группе и интервальные ускорения. Тренировки рассчитаны на любой уровень подготовки, темп подбирается индивидуально. Начало в 19:00, длительность полтора часа."
    },
    {
      "id": "3",
      "category": "rides",
      "title": "Гонка выходного дня: 60 километров по холмам",
      "date": "2026-06-21",
      "image": "/images/news3.jpg",
      "shortText": "Командная гонка с раздельным стартом. Регистрация открыта до 15 июня.",
      "fullText": "Командная гонка пройдёт по холмистой трассе длиной 60 километров. Старт раздельный, интервал между командами две минуты. Победителей определят по суммарному времени трёх лучших участников. Регистрация открыта до 15 июня, стартовый взнос покрывает питание на финише и памятные медали."
    },
    {
      "id": "4",
      "category": "education",
      "title": "Школа велосипедиста: безопасность на дороге",
      "date": "2026-07-08",
      "image": "/images/news4.jpg",
      "shortText": "Бесплатные занятия для начинающих: правила движения, сигналы, езда в городе.",
      "fullText": "Для начинающих велосипедистов проводятся бесплатные занятия. Темы курса: правила дорожного движения для велосипедистов, подача сигналов, безопасная езда в городе и в группе, выбор экипировки. Занятия ведут опытные инструкторы клуба, по окончании выдаётся памятка участника."
    },
    {
      "id": "5",
      "category": "maintenance",
      "title": "Мастер-класс по обслуживанию велосипеда",
      "date": "2026-08-15",
      "image": "/images/news5.jpg",
      "shortText": "Учимся самостоятельно регулировать тормоза, переключатели и менять камеру.",
      "fullText": "Мастер-класс посвящён самостоятельному обслуживанию велосипеда. Участники научатся регулировать тормоза и переключатели, менять камеру и покрышку, смазывать цепь и проверять затяжку ключевых узлов. Все инструменты предоставляет клуб, количество мест ограничено."
    }
  ]
}
```

#### `json-server/package.json`

```json
{
  "dependencies": {
    "json-server": "0.17.4"
  }
}
```

#### `scripts/load-image.ps1`

```powershell
$ErrorActionPreference = "Stop"
Set-Location (Split-Path -Parent $PSScriptRoot)

$File = $null
if ($args.Count -ge 1) {
  $File = $args[0]
} elseif (Test-Path "mivlgu-webdev.tar.gz") {
  $File = "mivlgu-webdev.tar.gz"
} elseif (Test-Path "mivlgu-webdev.tar") {
  $File = "mivlgu-webdev.tar"
} else {
  Write-Error "Не найден mivlgu-webdev.tar. Укажите путь: .\scripts\load-image.ps1 C:\path\file.tar"
}

if (-not (Test-Path $File)) {
  Write-Error "Файл не найден: $File"
}

Write-Host "Загружаю образ из $File (интернет не нужен)..."
docker load -i $File
Write-Host ""
Write-Host "Запуск: docker compose up"
```

#### `scripts/load-image.sh`

```bash
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

FILE="${1:-}"
if [ -z "${FILE}" ]; then
  if [ -f mivlgu-webdev.tar.gz ]; then
    FILE="mivlgu-webdev.tar.gz"
  elif [ -f mivlgu-webdev.tar ]; then
    FILE="mivlgu-webdev.tar"
  else
    echo "Не найден mivlgu-webdev.tar. Укажите путь: ./scripts/load-image.sh /path/to/file.tar" >&2
    exit 1
  fi
fi

if [ ! -f "${FILE}" ]; then
  echo "Файл не найден: ${FILE}" >&2
  exit 1
fi

echo "Загружаю образ из ${FILE} (интернет не нужен)..."
docker load -i "${FILE}"
echo
echo "Запуск:"
echo "  docker compose up"
```

<a id="questions"></a>

## 8. Сложные места и вопросы на защите

### Авторизация, магазин и защита операций

1. **Почему нельзя просто скрыть кнопку?** Запрос можно отправить отдельно. [club_require_admin](backend/club-auth.php) проверяет роль на сервере. Гость получает 401, пользователь без прав — 403.
2. **Что клиент передаёт при следующем запросе?** Браузер передаёт cookie VELOCLUBSID на пути /. В PHP-сессии хранится user_id. [Обработчик входа](backend/api/auth.php) меняет идентификатор после проверки пароля.
3. **Где хранятся пароли?** [Инициализация](backend/club-db.php) сохраняет хеш password_hash с PASSWORD_DEFAULT. При входе PHP вызывает password_verify. Демо-комбинации общедоступны для защиты.
4. **Зачем одновременно SQLite и Redux?** [Сервер](backend/api/cart.php) определяет владельца и возвращает состав с суммами. [Срез корзины](frontend/src/features/cart/cartSlice.js) обновляет интерфейс и считает единицы, включая повторы.
5. **Почему не localStorage?** Клиентское хранилище редактируется пользователем. [Layout](frontend/src/components/Layout.jsx) сохраняет в нём только тему. Роль и права определяет сервер.
6. **Что произойдёт при двойном оформлении?** [club_checkout](backend/club-shop.php) резервирует запись через BEGIN IMMEDIATE. После первого COMMIT второй запрос обнаружит пустую корзину. При исключении выполняется откат.
7. **Что будет при удалении товара?** [Схема v4](backend/data/club-migrate-v4.sql) удаляет его из корзин. В заказе остаются название, цена и количество, а product_id становится NULL.
8. **Почему выбран SQLite?** База учебного стенда помещается в одном файле. Для MySQL нужны драйвер PDO, другой DSN и параметры доступа в [конфигурации](backend/config.php), перенос данных и адаптация PRAGMA, AUTOINCREMENT, UPSERT, дат и блокировок.
9. **Чем отличаются две панели?** [AdminPage](frontend/src/components/AdminPage.jsx) работает с объектами сайта через проверяемые операции. [db.php](backend/db.php) позволяет работать непосредственно с SQL и использует отдельный вход.
10. **Сохранилась ли схема ЛБ7?** [useNewsLoad](frontend/src/features/news/useNewsLoad.js) загружает список через JSON Server при idle. NewsDetail читает запись селектором. [NewsEditor](frontend/src/components/NewsEditor.jsx) повторно используется в админке, запись выполняет PHP.

### Почему после обновления страницы новости видна ссылка на список?

В `frontend/src/components/NewsDetail.jsx` селектор selectNewsById сравнивает параметр URL с идентификатором в Redux. При прямом входе магазин пуст и статус idle. Страница предлагает перейти к списку по сценарию ЛБ7. При ready и неизвестном id показывается «Новость не найдена». Для демонстрации открыть `/news/1` в новой вкладке, перейти к списку и выбрать существующую публикацию.

### Почему загрузка не повторяется при переходах?

В `frontend/src/features/news/useNewsLoad.js` функция loadNews читает актуальное состояние через store.getState прямо перед запросом. Первое выполнение синхронно отправляет setLoading. Следующий вызов увидит loading и завершится. После ошибки допустим явный повтор. В инструментах разработчика можно отфильтровать сеть по news-data и пройти от списка к статье и обратно.

### Зачем нужны два сервера для новостей?

В `json-server/server.cjs` JSON Server предоставляет маршрут чтения для ЛБ7. При заданном NEWS_SOURCE каждый запрос начинает с чтения PHP. В `frontend/src/App.jsx` запись идёт в PHP, после ответа обновляется Redux. Для проверки создать тестовую новость, открыть `http://localhost:3001/news`, найти её и удалить через редактор. При недоступности PHP сервер вернёт ошибку, подмена устаревшим db.json не выполняется. Уже открытая вкладка не подписана на правки из другой вкладки.

### Где заданы названия категорий и как добавить новую?

В `backend/data/club-catalog-seed.sql` заданы девять начальных категорий. В `backend/data/news.json` хранятся исходные коды новостей. На работающем сайте источником служит таблица categories. Изменение seed-файла само по себе уже заполненную базу не обновляет.

В `backend/api/categories.php` возвращаются id, name, scope и code. В `frontend/src/components/GalleryPage.jsx` выбираются категории с областью gallery или с фактической ссылкой из фотографии. Для проверки на копии базы добавить категорию с новым кодом и областью gallery, связать с её id запись gallery_images и перезагрузить страницу. Кнопка получит имя из БД, фильтр сравнит числовые id. Аналогичный принцип используют RoutesPage и NewsList. Строки news, routes и gallery обозначают разделы.

### Как устроено увеличение фотографии?

В `frontend/src/components/GalleryPage.jsx` хранится photoId. Селектор selectGalleryById находит запись, а категория определяется по categoryId. Встроенный dialog показывает заголовок, изображение, описание, дополнительные сведения при наличии и ссылку на оригинал. Поле details добавляет `backend/data/club-migrate-v3.sql`. Vite отдаёт статические снимки. Пользовательские фото хранятся в SQLite и выдаются через photo.php.

### Как сохраняется поиск и есть ли пагинация?

В `frontend/src/components/NewsList.jsx` параметры q и category записываются через useSearchParams. Текст приводится к нижнему регистру, «ё» заменяется на «е». Каждое слово должно встретиться в объединении заголовка, краткого и полного текста. NewsCard передаёт строку поиска через состояние перехода, NewsDetail использует её в обратной ссылке. Пагинация списков сайта в проекте отсутствует. Для большого объёма данных стоило бы перенести выборку страниц и поиск на сервер. Ограничение LIMIT 200 в db.php относится только к просмотру таблицы.

### Что произойдёт при ошибке записи или одновременном запуске?

В `backend/api/news.php` функция club_save_news сохраняет и перечитывает публикацию в одной транзакции. При исключении выполняется откат. В `frontend/src/App.jsx` флаг newsWrite блокирует повторное нажатие в текущем экземпляре приложения. Отдельно в `backend/club-db.php` блокировка BEGIN IMMEDIATE и повторная проверка версии предотвращают двойную миграцию при параллельных первых запросах.

### Что меняется на телефоне и при переключении темы?

В `frontend/src/styles.css` медиазапросы меняют компоновку карточек и элементов управления. В `frontend/src/components/Layout.jsx` выбранная тема записывается в атрибут data-theme корневого элемента. Если браузер запретил localStorage, переключение продолжает работать в текущем сеансе. Для показа сузить окно и переключить тему, затем обновить страницу при доступном хранилище.

<a id="check"></a>

## Самопроверка

- [x] 1. Тема, стек, сущности, запуск, порты и остановка.
- [x] 2. Дерево и назначение каталогов.
- [x] 3. Compose, процессы, сеть и расположение SQLite.
- [x] 4. HTTP-маршруты, PHP, JSON Server, вход, валидация и ошибки.
- [x] 5. SQLite, первичные и внешние ключи, DDL, миграции, начальные данные и запросы.
- [x] 6. React, роутинг, компоненты, стили, Axios и Redux.
- [x] 7. Окружение, манифесты зависимостей, запуск и сборка.
- [x] 8. Вопросы преподавателя, места в коде и проверки на стенде.
- [x] Все исходники проекта в заданных границах включены полностью. Всего 80 файлов с кодом, конфигурацией и текстовыми данными. Полные листинги подписаны путями. Дерево и три SQL-примера в это число не входят.
- [x] Исключены сторонние библиотеки, каталоги зависимостей и сборок, история Git, lock-файлы, бинарные ресурсы, рабочая БД и локальные данные входа. Документация и пустой маркер каталога не относятся к исходникам.
