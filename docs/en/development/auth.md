# Authentication

The authentication mode is set by the `AUTH_MODE` environment variable and checked when the service starts. There are three supported values:

1. **`none`** — authentication is fully disabled. Middleware lets all requests through, actions run with `user_id = 0` (`/api/v1/auth/me` returns the system user `operator`). `POST /api/v1/auth/login` returns `400`.
2. **`local`** — local authentication. WMS checks credentials against the `users` table itself and issues its own JWT (HS256). `AUTH_REQUIRE_PASSWORD=false` allows login by login only (for example, an employee number) without a password. Token lifetime and audience are set by `AUTH_TOKEN_TTL` and `AUTH_JWT_AUDIENCE`. The signing secret is set by `AUTH_JWT_SECRET`; if the variable is not set, the service generates a random secret on the first start and saves it to `STORAGE_BASE_DIR/jwt_secret` (by default `./.data/jwt_secret`).
3. **`external`** — external authentication. The mode is reserved in the contract but not implemented yet: `POST /api/v1/auth/login` returns `501` with code `AUTH_EXTERNAL_NOT_IMPLEMENTED`, and external JWTs are not accepted.

An unknown `AUTH_MODE` value fails service startup.

## API Contract for Clients

A client must not know which mechanism checks the login and password. It relies only on two flags:

- **`GET /api/v1/system/info`** — fields `auth_enabled` and `require_password`. If `auth_enabled = false`, authentication is not required. A password is requested only when `require_password = true`.
- **`POST /api/v1/auth/login`** — accepts `{ "login": "...", "password": "..." }` (the password can be omitted if `require_password = false`) and returns `{ "token": "...", "user": { "id": 1, "name": "..." } }`.
- Protected requests pass the token in the `Authorization: Bearer <token>` header.

In local mode the token is issued with `aud` equal to `AUTH_JWT_AUDIENCE` when the variable is set, and is verified with the same value.
