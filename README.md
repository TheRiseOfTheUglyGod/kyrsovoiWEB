# Сайт велоклуба

Курсовой проект по WEB-технологиям. React и PHP с SQLite работают в учебном Docker-стенде. Отдельный контейнер JSON Server предоставляет маршруты чтения новостей для ЛБ7.

## Что понадобится

- Запущенный Docker Desktop или Docker Engine с Docker Compose.
- Файл `mivlgu-webdev.tar`, полученный от преподавателя или автора проекта. Передайте этот файл отдельно от репозитория. Он нужен один раз на каждом компьютере, где ещё нет образа `mivlgu-webdev:1.0`.

## Запуск с нуля

1. Скачайте проект через **Code → Download ZIP** и распакуйте его или выполните следующие команды.

   ```powershell
   git clone https://github.com/TheRiseOfTheUglyGod/kyrsovoiWEB.git
   cd kyrsovoiWEB
   ```

2. Откройте терминал в папке с `docker-compose.yml`. Загрузите образ, указав путь к полученному файлу. Если архив лежит рядом с `docker-compose.yml`, достаточно имени файла.

   ```powershell
   docker load -i mivlgu-webdev.tar
   docker compose up -d
   docker compose ps
   ```

3. Откройте [сайт](http://localhost:5173). Для проверки доступны [PHP API](http://localhost:8080/api/ping.php), [JSON Server](http://localhost:3001/news) и [редактор новостей](http://localhost:5173/editor/news).

При первом обращении к API сервер создаёт `backend/data/app.db` и переносит пять исходных новостей. Правки сохраняются в этом файле. React уже есть в Docker-образе. Vite подключает официальные Redux Toolkit и React Redux из [локальной сборки](frontend/src/vendor/redux-lab/NOTICE.md). После загрузки образа установка пакетов и интернет для запуска не нужны.

## Если порт 8080 занят

Если порт 5173 свободен, из папки проекта выполните команды ниже. Сайт доступен на [localhost:5173](http://localhost:5173), PHP через прокси — на [localhost:5173/api/ping.php](http://localhost:5173/api/ping.php). Флаг `--use-aliases` позволяет JSON Server найти PHP по имени `web`. Чтобы остановить Vite и PHP, нажмите Ctrl+C.

```powershell
docker compose up -d json-server
docker compose run --rm --no-deps --use-aliases -p 127.0.0.1:5173:5173 web
```

Если занят и порт 5173, замените `127.0.0.1:5173:5173` в команде на `127.0.0.1:15173:5173`, затем откройте [localhost:15173](http://localhost:15173).

Штатный запуск через `docker compose up -d` останавливается командой `docker compose down`. Для диагностики используйте `docker compose logs --tail=100 web`.

## Новости и категории

При первом открытии страницы со списком новостей React запрашивает JSON Server через прокси Vite и сохраняет ответ в Redux. Детальная страница выбирает запись из магазина по ID. При прямом открытии ссылки с пустым магазином она предлагает открыть список. Редактор пишет через PHP в SQLite, а JSON Server отдаёт актуальные данные этой же базы.

Девять начальных категорий и привязки маршрутов и галереи заданы в [club-catalog-seed.sql](backend/data/club-catalog-seed.sql). Исходные новости содержат коды категорий в [news.json](backend/data/news.json). В рабочей базе названия хранятся в таблице `categories`, а интерфейс получает их через [categories.php](backend/api/categories.php).

## Материалы курсовой

- [Пояснительная записка Word](Пояснительная%20записка.docx)
- [Этапы и сценарий защиты](Защита.md)
