# System Architecture

The system consists of several components:

- **Android app** — scans QR codes, shows stock balances, performs moves and printing.
- **Web UI (Vue 3)** — receiving, search, topology, and administration.
- **WMS Core (Go)** — main business logic and REST API.
- **PostgreSQL** — data storage and movement ledger.
- **CUPS Print Agent** — local agent for printing on printers.

```text
[ Android App ] ────(REST / JSON)────┐
  (QR camera, inventory balance,     ▼
  transfers, printing)        [ Go WMS Core ] ◄───► [ PostgreSQL ]
                                     ▲  │              (pg_trgm, JSONB,
[ Vue 3 Web UI ] ───(REST / JSON)────┘  │ (SSE / Poll)  storage ledger)
  (Receiving, searching,                ▼
   topology, admin)             [ CUPS Print Agent ] ──► [ Printers ]
```
