# Authentication

The authentication mode is set by the `AUTH_MODE` environment variable and checked when the service starts. There are three supported values:

1. **`none`** — authentication is fully disabled. Middleware lets all requests through, actions run with `user_id = 0` (`/api/v1/me` returns the system user `operator`). `POST /api/v1/auth/login` returns `400`.
2. **`local`** — local authentication. WMS checks credentials against the `users` table itself and issues its own JWT (HS256). `AUTH_REQUIRE_PASSWORD=false` allows login by login only (for example, an employee number) without a password. Token lifetime and audience are set by `AUTH_TOKEN_TTL` and `AUTH_JWT_AUDIENCE`. The signing secret is set by `AUTH_JWT_SECRET`; if the variable is not set, the service generates a random secret on the first start and saves it to `STORAGE_BASE_DIR/jwt_secret` (by default `./.data/jwt_secret`).
3. **`external`** — external authentication. The mode is reserved in the contract but not implemented yet: `POST /api/v1/auth/login` returns `501` with code `AUTH_EXTERNAL_NOT_IMPLEMENTED`, and external JWTs are not accepted.

An unknown `AUTH_MODE` value fails service startup.

## API Contract for Clients

A client must not know which mechanism checks the login and password. It relies only on two flags:

- **`GET /api/v1/system/info`** — fields `auth_enabled` and `require_password`. If `auth_enabled = false`, authentication is not required. A password is requested only when `require_password = true`.
- **`POST /api/v1/auth/login`** — accepts `{ "login": "...", "password": "..." }` (the password can be omitted if `require_password = false`) and returns `{ "token": "...", "user": { "id": 1, "name": "...", "must_change_password": false } }`.
- Protected requests pass the token in the `Authorization: Bearer <token>` header.
- **`GET /api/v1/me`** returns the user profile (including `must_change_password`), the user's `settings` (`thermal_printer_id`, `document_printer_id`), and the available `printers` (`id`, `name`, `type`, `is_online`). When the `must_change_password` flag is set, the UI suggests changing the password but does not block work.
- **`GET /api/v1/me/settings`** returns the current user's effective settings. **`PATCH /api/v1/me/settings`** accepts `{ "thermal_printer_id": 1, "document_printer_id": null }` and saves the selection in the profile; `null` means an explicit automatic choice. In `AUTH_MODE=none` settings are not saved.
- **`GET/PATCH /api/v1/settings/base/print`** — general print settings; **`GET/PATCH /api/v1/settings/users/{id}/print`** — user print settings. The user layer is available only when authentication is enabled: in `AUTH_MODE=none` requests to it return `400`. The print template catalog is available at `/api/v1/print-templates`.
- **`POST /api/v1/auth/change-password`** accepts `{ "current_password": "...", "new_password": "..." }` and changes the current user's password. After the change the `must_change_password` flag is reset.

The administrator sets the password in the "Users" section. Password requirements depend on the base `AUTH_REQUIRE_PASSWORD` setting: if password checking is enabled, a user without a password cannot sign in.

## Agents

Agents are local executors (printing, equipment, sensors, and others). They do not use JWT: an agent sends its token in the `X-Access-Token` header. The token is generated when an agent is created in the "Agents" section and is shown once. It can be rotated; after rotation the old token stops working. An inactive agent cannot authenticate. Every successful request updates the agent's last activity time.

In local mode the token is issued with `aud` equal to `AUTH_JWT_AUDIENCE` when the variable is set, and is verified with the same value.
