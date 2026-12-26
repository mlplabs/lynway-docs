# Configuration

The service reads settings from environment variables or from a `.env` file in the working directory.

## Database

PostgreSQL is the main data store.
On the first start the service creates tables by itself if the database already exists and the connection parameters are correct.

| Variable | Default | Description |
|---|---|---|
| `DB_HOST` | required | Database server address |
| `DB_PORT` | required | Database server port |
| `DB_USERNAME` | required | Database user name |
| `DB_PASSWORD` | required | Database user password |
| `DB_NAME` | required | Database name |
| `DB_POOL_MAX` | `3` | Maximum number of connections in the pool |

## First Start and Authentication

On the first start the service creates the `admin` user with the `admin` password.
The user name in the interface depends on `DEFAULT_LANG`: `Администратор` for `ru` or `Administrator` for `en`.

Local authentication is used by default (`AUTH_MODE=local`). To sign in, you need the administrator login and password.
If `AUTH_JWT_SECRET` is not set, the service generates a random secret on the first start. It is saved to the `jwt_secret` file in `STORAGE_BASE_DIR` (by default `./.data/jwt_secret`, permissions `0600`).

| Variable | Default | Description |
|---|---|---|
| `AUTH_MODE` | `local` | `none` — authentication is disabled.<br>`local` — local login and password check.<br>`external` — reserved, not implemented yet. |
| `AUTH_REQUIRE_PASSWORD` | `true` | Whether a password is required. Used in `local` mode. |
| `AUTH_JWT_SECRET` | not set | JWT signing secret (HS256) in `local` mode. If not set, it is generated automatically on the first start. |
| `AUTH_JWT_KEYS_BASE_URL` | not set | Reserved for future external authentication. Not used now. |
| `AUTH_TOKEN_TTL` | `96h` | Token lifetime. Used in `local` mode. |
| `AUTH_JWT_AUDIENCE` | not set | Token audience (`aud`). Optional. |

## Service Startup

| Variable | Default | Description |
|---|---|---|
| `HTTP_HOST` | `127.0.0.1` | Address the service listens on |
| `HTTP_PORT` | `8128` | Service port |
| `LOG_LEVEL` | `info` | Logging level |
| `INSTANCE_NAME` | empty | Instance name. Used in the mobile app as the connection name |
| `PUBLIC_URL` | `http://localhost` | Public service URL for external links |

## Language and Theme

| Variable | Default | Description |
|---|---|---|
| `DEFAULT_LANG` | `en` | Interface language: `en` or `ru`. Warehouse, system zones, and administrator name are created in this language on the first start |
| `DEFAULT_THEME` | `dark` | Interface theme: `dark` or `light` |

## Data Storage

| Variable | Default | Description |
|---|---|---|
| `STORAGE_BASE_DIR` | `./.data` | Service data directory. It stores images and the generated JWT secret |

## Warehouse Parameters

| Variable | Default | Description |
|---|---|---|
| `WHS_CELL_NAME_TEMPLATE` | `%02d-%01d-%02d-%03d-%02d-%02d` | Cell name template. Field order: zone, section (block), passage, rack, floor, number. Section is one digit (`0–9`) |
| `WHS_MAX_ITEM_IMAGES` | `6` | Maximum number of item photos |
