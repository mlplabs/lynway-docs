# Installation

This section describes the requirements and general installation steps for Lynway WMS.

## Requirements

- PostgreSQL 16.
- Go 1.25 or newer if you run the service from source.
- Docker and Docker Compose if you run the database in a container.

## Database Setup

The service needs an empty PostgreSQL database and a user with access to it.
Connection parameters are set with environment variables, for example:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=wms_user
DB_PASSWORD=wms_pass
DB_NAME=wms_db
```

If you use `docker-compose.yml` from the repository, the database and user are already configured, and the database port is published on `5432`.

## Running the Whole Stack in Docker

The repository's `docker-compose.yml` can start the database, migrations, and application with the web UI built inside the image:

```bash
docker compose --profile ce up -d --build
```

Without a profile (`docker compose up -d`), only the database and migrations are started.

The application image builds the frontend and the Go service inside Docker, so Node.js and Go are not needed on the host. Service data and the database are stored in Docker volumes.

## Starting the Service from Source

If the database is already started with `docker compose up -d`, run the service from source:

```bash
make run
```

Or build a binary and run it:

```bash
make build
```

The `.env` file in the working directory is loaded automatically.

On the first start the service:

- creates database tables using embedded migrations;
- creates a warehouse, system zones, and the `admin` user with the `admin` password;
- generates a JWT secret if `AUTH_JWT_SECRET` is not set.

Warehouse, zone, and administrator names are created in the language from `DEFAULT_LANG`.

## Checking Startup

After startup, check the following:

- `GET http://localhost:8128/health` should return `OK`;
- `GET http://localhost:8128/api/v1/system/info` should return system information;
- the web UI is available at `http://localhost:8128/`.

## Service Data

By default the service stores data in `./.data` (the `STORAGE_BASE_DIR` variable). This directory contains uploaded images and the generated JWT secret. Uploaded images can also be stored in an S3-compatible storage instead of the local directory — see [Data Storage](configuration.md#data-storage).

Keep this directory when updating or moving the service (or keep the S3 bucket with images when using S3 mode).

## Upgrade

1. Get the new version of the code or binary.
2. Restart the service.
3. On startup the service applies new migrations automatically.

Before upgrading, it is recommended to back up the database and the `.data` directory (or the S3 bucket with images).
