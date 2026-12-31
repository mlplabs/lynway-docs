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

Item photos can be stored locally or in an S3-compatible storage such as MinIO. The mode is set by `STORAGE_MODE`.

| Variable | Default | Description |
|---|---|---|
| `STORAGE_MODE` | `local` | Image storage mode: `local` or `s3` |
| `STORAGE_BASE_DIR` | `./.data` | Service data directory. It stores images (in `local` mode) and the generated JWT secret |
| `STORAGE_IMAGES_PATH` | `/images` | Images subdirectory inside `STORAGE_BASE_DIR`. Used in `local` mode only |

In both modes the database stores the same relative path in the form `items/<item id>/<uuid>.<extension>`. In local mode it is resolved relative to `STORAGE_BASE_DIR/STORAGE_IMAGES_PATH`; in `s3` mode it is resolved relative to the bucket root. Therefore, to switch modes, copy the files between the directory and the bucket while preserving the path structure.

### S3 Storage

Used when `STORAGE_MODE=s3`. On startup the service checks whether the bucket exists and creates it if missing (the corresponding permissions are required).

| Variable | Default | Description |
|---|---|---|
| `STORAGE_S3_ENDPOINT` | not set | S3-compatible service address without a scheme, for example `localhost:9000` or `s3.example.com`. Required in `s3` mode |
| `STORAGE_S3_BUCKET` | not set | Bucket name for images. Required in `s3` mode |
| `STORAGE_S3_REGION` | `us-east-1` | S3 region |
| `STORAGE_S3_ACCESS_KEY_ID` | not set | Access key ID |
| `STORAGE_S3_SECRET_ACCESS_KEY` | not set | Secret access key |
| `STORAGE_S3_USE_SSL` | `true` | Use HTTPS when connecting to S3 |

Example `.env` for MinIO:

```dotenv
STORAGE_MODE=s3
STORAGE_S3_ENDPOINT=localhost:9000
STORAGE_S3_BUCKET=wms-images
STORAGE_S3_ACCESS_KEY_ID=minioadmin
STORAGE_S3_SECRET_ACCESS_KEY=minioadmin
STORAGE_S3_USE_SSL=false
```

## Warehouse Parameters

| Variable | Default | Description |
|---|---|---|
| `WHS_CELL_NAME_TEMPLATE` | `{zone:02}-{section:1}-{passage:02}-{rack:03}-{floor:02}-{number:02}` | Cell name template |
| `WHS_MAX_ITEM_IMAGES` | `6` | Maximum number of item photos |

### Cell Name Template

The template uses named fields:

- `zone` — zone;
- `section` — section (block);
- `passage` — passage;
- `rack` — rack;
- `floor` — floor;
- `number` — cell number.

Field format: `{field}` or `{field:NN}`. In the second case, the value is padded with zeros to width `NN` (`1–6`). If the value is longer than the width, it is printed in full.

The template may contain any characters, including Cyrillic and spaces. Newlines and control characters are forbidden. The template is checked when the service starts: if it is invalid, the service does not start.

Examples:

- `{zone:02}-{section:1}-{passage:02}-{rack:03}-{floor:02}-{number:02}` -> `02-1-03-004-05-06`;
- `{rack:02}-{floor:02}-{number:02}` -> `04-05-06` — for a small warehouse without zones, sections, and passages;
- `Place {number:03}` -> `Place 006` — for personal storage.

> **Important:** if you remove a field that distinguishes cells (for example, `section` or `passage`) from the template, several cells may get the same name. This can be confusing on printed labels and in lists. For a small warehouse this is acceptable: for example, if you work within one passage, you can omit the section and passage, and if you use one zone, you can omit `zone` as well.
