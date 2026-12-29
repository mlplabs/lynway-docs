# Quick Start

This section helps you start Lynway WMS locally.

## Requirements

- Docker and Docker Compose.
- Go 1.25 or newer and Node.js 22+ — only if you run the service from source.
- `make` utility (optional).

## Option 1. The Whole Stack in Docker

1. Clone the repository:

   ```bash
   git clone https://github.com/mlplabs/lynway-wms.git
   cd lynway-wms
   ```

2. Build the frontend and service and start the database, migrations, and application:

   ```bash
   docker compose --profile ce up -d --build
   ```

   If Docker requires administrator rights, use `sudo docker compose --profile ce up -d --build`.

On the first start the service creates tables and initial data by itself: a warehouse, system zones, and the `admin` user with the `admin` password.

## Option 2. Database in Docker, Service from Source

1. Clone the repository:

   ```bash
   git clone https://github.com/mlplabs/lynway-wms.git
   cd lynway-wms
   ```

2. Start the database and migrations:

   ```bash
   docker compose up -d
   ```

   Without a profile, only the database and migrations are started. If Docker requires administrator rights, use `sudo docker compose up -d`.

3. Create a `.env` file in the repository root. Minimal example for the database from `docker-compose.yml`:

   ```env
   DB_HOST=localhost
   DB_PORT=5001
   DB_USERNAME=wms_user
   DB_PASSWORD=wms_pass
   DB_NAME=wms_db
   ```

4. Start the service:

   ```bash
   make run
   ```

   The command builds the web UI and starts the Go backend.

## What to Open After Startup

- Web UI: http://localhost:8128/
- Swagger UI: http://localhost:8128/api/v1/docs/index.html
- Health check: http://localhost:8128/health

If you need another address or port, change `HTTP_HOST` and `HTTP_PORT`. See [Configuration](configuration.md) for details.
