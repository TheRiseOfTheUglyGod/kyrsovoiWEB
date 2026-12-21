# Сайт велоклуба · Дополнение к контексту после миграций v4 и v5

Версия исходников 031c835. Для тем о доступе, каталогах и заказах это дополнение заменяет соответствующие пояснения старого контекста. Старые справочные файлы сохранены. Полные листинги приведены в приложении 1 к записке.

## Как проходит заказ

Посетитель видит публичный каталог. После входа браузер отправляет cookie вместе с запросами к /api через Vite. В базе записываются позиции текущего владельца. При оформлении сервер повторно читает цены, создаёт заказ и сохраняет строки, затем очищает корзину внутри одной транзакции. Клиент отправляет команду оформления без суммы и номера пользователя. Администратор меняет статус через /admin?tab=orders. Оплата и регистрация отсутствуют.

## Новые таблицы

[Миграция](backend/data/club-migrate-v4.sql) выполняется в [club_pdo](backend/club-db.php) после v3. При чистой установке регистрируются версии 2, 3, 4. Для готовой версии 3 выполняется только v4. Демо-аккаунты создаёт club_seed_users при пустой users. Все новые id — INTEGER PRIMARY KEY AUTOINCREMENT.

| Таблица | Поля кроме id | Ограничения |
|---|---|---|
| users | login, password_hash, role, created_at | Уникальный login, admin или user |
| products | title, description, price, kind, image_path, created_at | Цена положительная, equipment / training / rental, путь необязателен |
| cart_items | user_id, product_id, quantity | Пара уникальна, оба FK с CASCADE, количество 1–99 на уровне API |
| orders | user_id, status, total, created_at | FK RESTRICT, сумма от нуля, new / processing / done / cancelled |
| order_items | order_id, product_id, title, price, quantity | FK заказа CASCADE, FK товара SET NULL, количество больше нуля |

В site_sections добавлен shop с порядком 45. В версии 5 для восьми начальных позиций с пустым image_path подключены изображения из [каталога фотографий](frontend/public/images/products/). Их виды ограничены схемой. Категории новостей, галереи и маршрутов по-прежнему загружаются из categories.

## Галерея и фотографии товаров

[Миграция v5](backend/data/club-migrate-v5.sql) выполняется в [club-db.php](backend/club-db.php) после v4. Новая таблица gallery_files содержит gallery_id (PK, FK с ON DELETE CASCADE), token (UNIQUE), mime и content (BLOB). Статические снимки остаются в public. Содержимое загруженных файлов сохраняется вместе с базой.

[AdminPage](frontend/src/components/AdminPage.jsx) передаёт файл через POST [gallery.php](backend/api/gallery.php) в формате multipart/form-data. Для замены используется ?id=. Изменение только описания выполняется прежним PUT JSON. Запись разрешена администратору. Публичный GET [photo.php](backend/api/photo.php)?key= возвращает байты фотографии. Допускаются JPEG, PNG и WebP до 8 МБ и 24 Мп, не более 12 000 пикселей по стороне.

В Chrome проверены добавление WebP, редактирование текста, замена на JPEG, открытие снимка и каскадное удаление. При загрузке гостем получен 401, участником 403, при передаче текстового файла администратором 422.

## API и права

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

## Маршруты и Redux Toolkit

| Страница | Компонент | Состояние и действия |
|---|---|---|
| /login | LoginPage | auth.user, status, error. Начальная проверка сессии в App, повторное чтение корзины после входа |
| /shop | ShopPage | products.items из GET, локальный фильтр kind, POST обновляет cart |
| /cart | CartPage | cart.items и total. selectCartCount суммирует quantity. Заказ очищает срез |
| /orders | OrdersPage | orders.items, status, error. Перед уходом список очищается |
| /admin | AdminPage | AdminOnly, вкладки по ?tab=news, routes, gallery, products, orders. Общая форма CatalogEditor, NewsEditor и OrdersAdmin |
| /editor/news | NewsEditor | Та же проверка AdminOnly, тот же обработчик сохранения |

Четыре прежних среза news, routes, gallery, categories сохранены. Запросами управляют компоненты через Axios, редюсеры принимают результаты через dispatch. Авторизация и корзина не записываются в localStorage.

## Изменённые и новые файлы

- Создан [backend/api/auth.php](backend/api/auth.php)
- Создан [backend/api/cart.php](backend/api/cart.php)
- Изменён [backend/api/gallery.php](backend/api/gallery.php)
- Изменён [backend/api/news.php](backend/api/news.php)
- Создан [backend/api/orders.php](backend/api/orders.php)
- Создан [backend/api/products.php](backend/api/products.php)
- Изменён [backend/api/routes.php](backend/api/routes.php)
- Создан [backend/club-auth.php](backend/club-auth.php)
- Создан [backend/club-catalog.php](backend/club-catalog.php)
- Изменён [backend/club-db.php](backend/club-db.php)
- Создан [backend/club-shop.php](backend/club-shop.php)
- Создан [backend/data/club-migrate-v4.sql](backend/data/club-migrate-v4.sql)
- Изменён [frontend/src/App.jsx](frontend/src/App.jsx)
- Изменён [frontend/src/app/store.js](frontend/src/app/store.js)
- Создан [frontend/src/components/AdminPage.jsx](frontend/src/components/AdminPage.jsx)
- Создан [frontend/src/components/CartPage.jsx](frontend/src/components/CartPage.jsx)
- Изменён [frontend/src/components/Layout.jsx](frontend/src/components/Layout.jsx)
- Создан [frontend/src/components/LoginPage.jsx](frontend/src/components/LoginPage.jsx)
- Изменён [frontend/src/components/NewsList.jsx](frontend/src/components/NewsList.jsx)
- Создан [frontend/src/components/OrdersPage.jsx](frontend/src/components/OrdersPage.jsx)
- Создан [frontend/src/components/ShopPage.jsx](frontend/src/components/ShopPage.jsx)
- Изменён [frontend/src/config.js](frontend/src/config.js)
- Создан [frontend/src/features/auth/authSlice.js](frontend/src/features/auth/authSlice.js)
- Создан [frontend/src/features/cart/cartSlice.js](frontend/src/features/cart/cartSlice.js)
- Создан [frontend/src/features/orders/ordersSlice.js](frontend/src/features/orders/ordersSlice.js)
- Создан [frontend/src/features/shop/productsSlice.js](frontend/src/features/shop/productsSlice.js)
- Изменён [frontend/src/styles.css](frontend/src/styles.css)
- Изменён [frontend/src/utils.js](frontend/src/utils.js)

Обновлены [README](README.md), [сценарий защиты](Защита.md) и пояснительная записка Word. Полный код собран в [основном контексте](COURSEWORK_CONTEXT.md).

## Проверки на стенде

- PHP в Docker проверил синтаксис всех 22 PHP-файлов. Проверка SQLite foreign_key_check вернула пустой результат в обеих тестовых базах.
- Копия базы версии 2 обновлена исходным приложением до 3, затем новой версией до 4. Чистый каталог данных получил версии 2, 3 и 4. Рабочий файл не удалялся.
- Выполнено по 85 HTTP-проверок на каждой базе. Проверены вход, выход, неверный пароль, публичное чтение, роли при записи, CRUD, ограничения количества, конфликт пути, снимок цены после удаления товара, обновление и удаление заказа. Учебный db.php показал все пять таблиц.
- Vite успешно собрал 119 модулей. При занятом 8080 использован docker exec внутри запущенного через Compose контейнера web. Предупреждение Vite относится к размеру итогового JS.
- В Chrome с отдельной тестовой БД пройден путь от фильтра магазина до заказа и статуса «В работе». Проверены экран 403, формы трёх каталогов и узкий экран 375 пикселей. Проверка cookie через Vite на рабочем стенде выполнена отдельно.

## Десять вопросов преподавателя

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
