# Getting Started

This section describes how to start Lynway WMS and configure its main parameters.

- [Quick Start](quick-start.md) — minimal steps for a local run.
- [Installation](installation.md) — requirements, database setup, and first start.
- [Configuration](configuration.md) — environment variables and defaults.

## Zero Config

Lynway WMS starts with minimal configuration. Zero Config mode is enabled by default: the system does not require you to describe all storage locations in advance and does not require lots or serials.

### Working Without Cells

Immediately after the first start, each warehouse has only the `Receiving`, `Storage`, and `Dispatch` zones. There are no cells in them. If no cells have been created, items can be received and moved at the zone or container level.

Cells are needed only when you want precise address-based storage inside a zone. If cells have been created in a zone, you must specify a cell for operations in that zone. The exception is the system dispatch zone.

### Working Without Lots and Serials

Lots and serials are optional. The user may omit `lot_id` and `serial_id`, and stock will be tracked by item, location, and container.

If a lot or serial is specified, that stock is tracked separately from stock without a lot or serial and from other lots and serials. Zero Config mode has no strict rules that require or forbid these fields.

### Default Printers

Printers do not need to be configured manually. If no printer is selected in the profile, and also in `AUTH_MODE=none` (Zero Config), the system uses default printers: the first matching `thermal` and `document` printers (online printers take priority). The print agent registers printers automatically.

### Growing Gradually

You can make the warehouse more complex as needed:

- create cells and enable address-based storage;
- use containers to group items;
- start passing lots and serials in operations.

Existing operations and data do not require separate configuration for this.
