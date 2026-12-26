# API

## Swagger

The API specification is available in Swagger UI:

`http://localhost:8128/api/v1/docs/index.html`

The address and port depend on `HTTP_HOST` and `HTTP_PORT`.

## General Rules

- All API methods are under `/api/v1`.
- Responses are returned in JSON. Data is usually inside the `data` field.
- Protected requests require the `Authorization: Bearer <token>` header.
- Stock-changing operations require the `Idempotency-Key` header.

See Swagger for the exact list of methods, parameters, and responses.
