# Quick Start

This section helps you start Lynway WMS locally.

## Requirements

- Docker and Docker Compose.
- Go 1.25 or newer.
- `make` utility (optional).

## Steps

1. Clone the backend repository:

   ```bash
   git clone https://github.com/mlplabs/lynway-wms.git
   cd lynway-wms
   ```

2. Create a `.env` file in the repository root. Minimal example for the database from `docker-compose.yml`:

   ```env
   DB_HOST=localhost
   DB_PORT=5001
   DB_USERNAME=wms_user
   DB_PASSWORD=wms_pass
   DB_NAME=wms_db
   ```

3. Start the database:

   ```bash
   docker compose up -d
   ```

   If Docker requires administrator rights, use `sudo docker compose up -d`.

4. Start the service:

   ```bash
   make run
   ```

   You can also run the service without `make`:

   ```bash
   go run ./cmd/lynway-wms
   ```

On the first start the service creates tables and initial data by itself: a warehouse, system zones, and the `admin` user with the `admin` password.

## What to Open After Startup

- Web UI: http://localhost:8128/
- Swagger UI: http://localhost:8128/api/v1/docs/index.html
- Health check: http://localhost:8128/health

If you need another address or port, change `HTTP_HOST` and `HTTP_PORT`. See [Configuration](configuration.md) for details.
