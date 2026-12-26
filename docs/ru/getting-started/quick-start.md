# Быстрый старт

Этот раздел поможет запустить Lynway WMS локально.

## Что нужно

- Docker и Docker Compose.
- Go 1.25 или новее.
- Утилита `make` (необязательно).

## Шаги

1. Клонируйте репозиторий бэкенда:

   ```bash
   git clone https://github.com/mlplabs/lynway-wms.git
   cd lynway-wms
   ```

2. Создайте файл `.env` в корне репозитория. Минимальный пример для базы из `docker-compose.yml`:

   ```env
   DB_HOST=localhost
   DB_PORT=5001
   DB_USERNAME=wms_user
   DB_PASSWORD=wms_pass
   DB_NAME=wms_db
   ```

3. Поднимите базу данных:

   ```bash
   docker compose up -d
   ```

   Если Docker требует права администратора, используйте `sudo docker compose up -d`.

4. Запустите сервис:

   ```bash
   make run
   ```

   Вместо `make run` можно выполнить:

   ```bash
   go run ./cmd/lynway-wms
   ```

При первом запуске сервис сам создаст таблицы и начальные данные: склад, системные зоны и пользователя `admin` с паролем `admin`.

## Что открыть после запуска

- Веб-интерфейс: http://localhost:8128/
- Swagger UI: http://localhost:8128/api/v1/docs/index.html
- Проверка состояния: http://localhost:8128/health

Если нужен другой адрес или порт, измените `HTTP_HOST` и `HTTP_PORT`. Подробнее — в разделе [Конфигурация](configuration.md).
