# Быстрый старт

Этот раздел поможет запустить Lynway WMS локально.

## Что нужно

- Docker и Docker Compose.
- Go 1.25 или новее и Node.js 22+ — только если запускаете сервис из исходников.
- Утилита `make` (необязательно).

## Вариант 1. Весь стек в Docker

1. Клонируйте репозиторий:

   ```bash
   git clone https://github.com/mlplabs/lynway-wms.git
   cd lynway-wms
   ```

2. Соберите фронтенд и сервис и запустите базу, миграции и приложение:

   ```bash
   docker compose --profile ce up -d --build
   ```

   Если Docker требует права администратора, используйте `sudo docker compose --profile ce up -d --build`.

При первом запуске сервис сам создаст таблицы и начальные данные: склад, системные зоны и пользователя `admin` с паролем `admin`.

## Вариант 2. База в Docker, сервис из исходников

1. Клонируйте репозиторий:

   ```bash
   git clone https://github.com/mlplabs/lynway-wms.git
   cd lynway-wms
   ```

2. Поднимите базу данных и миграции:

   ```bash
   docker compose up -d
   ```

   Без профиля запускаются только база и миграции. Если Docker требует права администратора, используйте `sudo docker compose up -d`.

3. Создайте файл `.env` в корне репозитория. Минимальный пример для базы из `docker-compose.yml`:

   ```env
   DB_HOST=localhost
   DB_PORT=5001
   DB_USERNAME=wms_user
   DB_PASSWORD=wms_pass
   DB_NAME=wms_db
   ```

4. Запустите сервис:

   ```bash
   make run
   ```

   Команда соберёт веб-интерфейс и запустит Go-бэкенд.

## Что открыть после запуска

- Веб-интерфейс: http://localhost:8128/
- Swagger UI: http://localhost:8128/api/v1/docs/index.html
- Проверка состояния: http://localhost:8128/health

Если нужен другой адрес или порт, измените `HTTP_HOST` и `HTTP_PORT`. Подробнее — в разделе [Конфигурация](configuration.md).
