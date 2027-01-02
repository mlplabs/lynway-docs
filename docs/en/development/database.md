# PostgreSQL Database Schema

Tables are created by embedded migrations when the service starts. Migrations are located in the backend repository in the `migrations/wms_db` directory.

## Warehouses (`warehouses`)

On the first start the service creates one warehouse. Its name depends on `DEFAULT_LANG`: `Мой склад` for `ru` or `My warehouse` for `en`.

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | `serial` | — | Primary key |
| `name` | `varchar(100)` | — | Warehouse name |
| `created_by` | `integer` | `NULL` | ID of the user who created the record |
| `updated_by` | `integer` | `NULL` | ID of the user who changed the record |

## Warehouse Zones (`zones`)

On the first start the service creates three zones. Their names depend on `DEFAULT_LANG`: `Приемка`, `Хранение`, `Отгрузка` for `ru` or `Receiving`, `Storage`, `Dispatch` for `en`.

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | `serial` | — | Primary key |
| `name` | `varchar(100)` | — | Zone name |
| `type` | `varchar(20)` | — | Zone type: `RECEIVING`, `STORAGE`, `DISPATCH`. Future: `QUARANTINE`, `DEFECT` |
| `is_system` | `boolean` | `false` | System zone. Created with the warehouse and cannot be deleted |
| `warehouse_id` | `integer` | — | Reference to the warehouse (`warehouses.id`) |
| `created_by` | `integer` | `NULL` | ID of the user who created the record |
| `updated_by` | `integer` | `NULL` | ID of the user who changed the record |

## Cells and Storage Locations (`cells`)

A cell is a specific storage location inside a zone. Coordinates define the cell address in the warehouse.

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | `bigserial` | — | Primary key |
| `name` | `varchar(50)` | `''` | Cell name |
| `whs_id` | `integer` | `0` | Warehouse ID |
| `zone_id` | `integer` | `0` | Reference to the zone (`zones.id`) |
| `passage_id` | `integer` | `0` | Passage or aisle |
| `rack_id` | `integer` | `0` | Rack or shelf |
| `section_id` | `integer` | `0` | Section (block) — group of passages |
| `floor` | `integer` | `0` | Floor or tier |
| `number` | `integer` | `0` | Sequence number on the rack |
| `sz_length` | `integer` | `0` | Cell length. Planned for v1.2 |
| `sz_width` | `integer` | `0` | Cell width. Planned for v1.2 |
| `sz_height` | `integer` | `0` | Cell height. Planned for v1.2 |
| `sz_volume` | `numeric(8, 3)` | `0` | Cell volume. Planned for v1.2 |
| `sz_uf_volume` | `numeric(8, 3)` | `0` | Usable cell volume. Planned for v1.2 |
| `sz_weight` | `numeric(8, 3)` | `0` | Maximum cell weight. Planned for v1.2 |
| `is_size_free` | `boolean` | `false` | Cell has no size limits |
| `is_weight_free` | `boolean` | `false` | Cell has no weight limits |
| `not_allowed_in` | `boolean` | `false` | Inbound placement is forbidden |
| `not_allowed_out` | `boolean` | `false` | Outbound picking is forbidden |
| `is_service` | `boolean` | `false` | Service cell |
| `created_by` | `integer` | `NULL` | ID of the user who created the record |
| `updated_by` | `integer` | `NULL` | ID of the user who changed the record |

Indexes:

- `idx_cells_zone_service` — on `zone_id`, `is_service`;
- `idx_cells_hierarchy` — on `whs_id`, `zone_id`, `section_id`, `passage_id`, `rack_id`, `floor`, `number`.

## Containers and Packaging (`containers`)

A container is packaging for storing an item or other containers.

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | `bigserial` | — | Primary key |
| `name` | `text` | `NULL` | Container name |
| `type` | `integer` | `0` | Container type |
| `parent_id` | `integer` | `0` | Parent container. `0` means an external container |
| `root_id` | `integer` | `NULL` | ID of the root container of the whole nested structure |
| `depth` | `integer` | `0` | Nesting level. `0` — external container |
| `created_by` | `integer` | `NULL` | ID of the user who created the record |
| `updated_by` | `integer` | `NULL` | ID of the user who changed the record |

Indexes:

- `idx_containers_root` — on `root_id`;
- `idx_containers_parent` — on `parent_id`.

## Manufacturers (`manufacturers`)

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | `serial` | — | Primary key |
| `name` | `text` | — | Manufacturer name. Unique value |
| `created_by` | `integer` | `NULL` | ID of the user who created the record |
| `updated_by` | `integer` | `NULL` | ID of the user who changed the record |

The `idx_manufacturers_name_trgm` index speeds up name search via `pg_trgm`.

## Items (`items`)

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | `bigserial` | — | Primary key |
| `name` | `text` | — | Item name. Search uses `pg_trgm` |
| `manufacturer_id` | `integer` | `NULL` | Reference to the manufacturer (`manufacturers.id`) |
| `sku` | `text` | `NULL` | SKU |
| `barcode` | `text` | `NULL` | Factory barcode. Unique value |
| `description` | `text` | `NULL` | Item description |
| `tags` | `text[]` | `'{}'` | Item tags |
| `attributes` | `jsonb` | `'{}'` | Additional attributes: color, brand, and others |
| `created_at` | `timestamptz` | `now()` | Creation date |
| `updated_at` | `timestamptz` | `now()` | Change date |
| `created_by` | `integer` | `NULL` | ID of the user who created the record |
| `updated_by` | `integer` | `NULL` | ID of the user who changed the record |

Indexes:

- `idx_items_name_trgm` — name search via `pg_trgm`;
- `idx_items_tags` — tag search;
- `idx_items_attributes` — attribute search;
- `idx_items_barcode_unique` — unique index on `LOWER(TRIM(barcode))` for non-empty barcodes.

## Item Photos (`item_images`)

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | `serial` | — | Primary key |
| `item_id` | `integer` | — | Reference to the item (`items.id`). Photos are deleted when the item is deleted |
| `file_path` | `text` | — | Path to the image file |
| `mime_type` | `text` | `'image/jpeg'` | Image MIME type |
| `sort_order` | `integer` | `0` | Display order |
| `created_at` | `timestamptz` | `now()` | Upload date |

The `idx_item_images_item_id` index — on `item_id`, `sort_order`, `id`.

## Movement Ledger (`storage`)

This table stores all stock changes.

| Column | Type | Default | Description |
|---|---|---|---|
| `row_id` | `varchar(36)` | `''` | Warehouse operation ID |
| `row_time` | `timestamptz` | `now()` | Record time |
| `whs_id` | `integer` | `NULL` | Warehouse ID |
| `zone_id` | `integer` | `NULL` | Zone ID |
| `cell_id` | `integer` | `NULL` | Reference to the cell (`cells.id`) |
| `container_id` | `integer` | `NULL` | Container ID |
| `item_id` | `integer` | `NULL` | Item ID |
| `lot_id` | `bigint` | `NULL` | Reserved for lots (`item_lots.id`). Not filled yet. There is no foreign key |
| `serial_id` | `bigint` | `NULL` | Reserved for serials (`item_serials.id`). There is no foreign key |
| `quantity` | `integer` | `NULL` | Quantity. Receipt and issue have opposite signs |
| `created_by` | `integer` | `NULL` | ID of the user who performed the operation |

The `chk_storage_location` constraint requires `whs_id` and `zone_id` to be filled, and at least one object to be specified: `container_id` or `item_id`.

Balances and movement history are already split by `lot_id` and `serial_id`. Both dimensions are included in groupings, exact balance filters, and pagination cursors. This will allow the same item in the same cell to be tracked separately by lot and serial.

Indexes:

- `idx_storage_balance` — on `zone_id`, `cell_id`, `container_id`, `item_id`, `lot_id`, `serial_id`, includes `quantity`;
- `idx_storage_item` — on `item_id`, `lot_id`, `serial_id`;
- `idx_storage_container` — on `container_id`, `lot_id`, `serial_id`;
- `idx_storage_row_id` — on `row_id`.

## Agents (`agents`)

Agents are local executors: printing, equipment, sensors, and other external devices. Agents use their own token without JWT.

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | `bigserial` | — | Primary key |
| `name` | `varchar(100)` | `NULL` | Agent name |
| `type` | `varchar(32)` | `'print'` | Agent type: `print`, `device`, `sensor`, `executor`, `custom`, or a custom value |
| `description` | `text` | `NULL` | Agent description |
| `is_active` | `boolean` | `true` | Agent is active. An inactive agent cannot authenticate |
| `last_seen_at` | `timestamptz` | `NULL` | Time of the last agent request |
| `created_by` | `integer` | `NULL` | ID of the user who created the record |
| `updated_by` | `integer` | `NULL` | ID of the user who changed the record |
| `token` | `text` | `NULL` | Agent access token. Unique value. Shown once on creation and token rotation |
| `created_at` | `timestamptz` | `now()` | Creation date |
| `updated_at` | `timestamptz` | `now()` | Change date |

Indexes:

- `idx_agents_type` — on `type`;
- `idx_agents_active` — on `is_active`.

## Printers (`printers`)

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | `serial` | — | Primary key |
| `agent_id` | `text` | — | Print agent ID |
| `cups_name` | `text` | — | Printer name in CUPS |
| `display_name` | `text` | — | Printer display name |
| `type` | `varchar(32)` | `'thermal'` | Printer type: `thermal` — labels, `document` — A4 documents |
| `is_online` | `boolean` | `true` | Printer is online |
| `last_seen_at` | `timestamptz` | `now()` | Time of the last agent response |
| `created_by` | `integer` | `NULL` | ID of the user who created the record |
| `updated_by` | `integer` | `NULL` | ID of the user who changed the record |

The `agent_id`, `cups_name` pair must be unique. The `idx_printers_type` index — on `type`.

## Print Jobs (`print_jobs`)

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | `bigserial` | — | Primary key |
| `printer_id` | `integer` | `NULL` | Reference to the printer (`printers.id`) |
| `print_type` | `integer` | `NULL` | Print job type: `1` — standard label |
| `payload_type` | `varchar(10)` | `NULL` | Data type for printing: `PDF`, `PNG`, `RAW` |
| `payload_data` | `bytea` | `NULL` | Data to print |
| `entity_type_id` | `integer` | `NULL` | Object type if the agent builds the label itself |
| `entity_id` | `integer` | `NULL` | Object ID if the agent builds the label itself |
| `copies` | `integer` | `1` | Number of copies |
| `status` | `integer` | `0` | Job status |
| `error_text` | `text` | `NULL` | Error text |
| `created_at` | `timestamptz` | `now()` | Creation date |
| `created_by` | `integer` | `NULL` | ID of the user who created the job |

The `idx_print_jobs_status` index — on `printer_id`, `status`, `created_at`.

## Print Templates (`print_templates`)

Catalog of current print templates. There is no version history: editing a template overwrites it. Reproducibility of already created jobs is provided by a template snapshot stored inside the job.

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | `serial` | — | Primary key |
| `name` | `text` | — | Template name. Must not be empty |
| `print_type` | `varchar(64)` | — | Internal print type: `cell.label`, `item.label`, `container.label`, `employee.badge`, `document.a4` |
| `body` | `jsonb` | — | JSON print template |
| `media_kind` | `varchar(32)` | — | Media kind: `label` or `document` |
| `width_mm` | `double precision` | — | Media width in millimeters, greater than 0 |
| `height_mm` | `double precision` | — | Media height in millimeters, greater than 0 |
| `created_at` | `timestamptz` | `now()` | Creation date |
| `updated_at` | `timestamptz` | `now()` | Change date |
| `created_by` | `integer` | `NULL` | ID of the user who created the template |
| `updated_by` | `integer` | `NULL` | ID of the user who changed the template |

The `idx_print_templates_print_type` index — on `print_type`.

Migration `00011_print_templates` creates five system templates and the base `print.template.<print_type>` keys in `workconfig_base` once. Existing administrator values are not overwritten; after the migration the application does not restore deleted or changed templates.

## Users (`users`)

On the first start the service creates the `admin` user with the `admin` password. The user name depends on `DEFAULT_LANG`: `Администратор` for `ru` or `Administrator` for `en`.

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | `serial` | — | Primary key |
| `login` | `text` | — | Login. Unique value |
| `name` | `text` | — | User name |
| `password_hash` | `text` | `NULL` | Password hash. Can be `NULL` if a password is not required or external JWT is used |
| `external_sub` | `text` | `NULL` | User ID in an external system. Unique value |
| `is_active` | `boolean` | `true` | User is active |
| `must_change_password` | `boolean` | `false` | Ask the user to change the password on sign-in |
| `created_at` | `timestamptz` | `now()` | Creation date |
| `updated_at` | `timestamptz` | `now()` | Change date |
| `created_by` | `integer` | `NULL` | ID of the user who created the record |
| `updated_by` | `integer` | `NULL` | ID of the user who changed the record |

## Settings (`workconfig_base`, `workconfig_presets`, `workconfig_user_sets`)

Settings are stored sparsely in layers `base → user set`. Values are JSONB objects: a key means an override, a missing key means inheritance, and an explicit `null` is a separate value (for example, "auto" or "disabled").

A preset is a named value template that does not participate in inheritance. Its values can be copied into an existing user set or used to create a new user set; after copying, the set is independent of the preset.

### Base Layer (`workconfig_base`)

System-wide settings. The table always contains a single row with `id = 1`.

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | `smallint` | `1` | Primary key. Only `1` is allowed |
| `values` | `jsonb` | `'{}'` | Sparse base values |
| `updated_at` | `timestamptz` | `now()` | Change date |

### Presets (`workconfig_presets`)

Named settings templates for copying into user sets. A preset has no parent; nested presets are not supported.

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | `serial` | — | Primary key |
| `name` | `text` | — | Preset name. Must not be empty |
| `values` | `jsonb` | `'{}'` | Sparse preset values |
| `created_at` | `timestamptz` | `now()` | Creation date |
| `updated_at` | `timestamptz` | `now()` | Change date |

The `CHECK (btrim(name) <> '')` constraint does not allow an empty name.

### User Sets (`workconfig_user_sets`)

Named user settings sets that inherit from the base layer. A user can have multiple sets; regular operations currently use the set named `default`.

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | `serial` | — | Primary key |
| `user_id` | `integer` | — | Reference to the user (`users.id`). Deleted with the user |
| `name` | `text` | `'default'` | Set name. Must not be empty |
| `values` | `jsonb` | `'{}'` | Sparse set values |
| `created_at` | `timestamptz` | `now()` | Creation date |
| `updated_at` | `timestamptz` | `now()` | Change date |

The `CHECK (btrim(name) <> '')` constraint does not allow an empty name. The `UNIQUE (user_id, name)` constraint prevents two sets with the same name for one user.

Migration `00010_workconfig` creates these tables and drops the former `user_settings` table; no old data is migrated.

Planned: a separate `settings` table for system settings outside `workconfig`. It does not exist yet and must not overlap with `workconfig` keys.

## Operation Idempotency (`operations_inbox`)

This table stores responses to requests with the `Idempotency-Key` header.

| Column | Type | Default | Description |
|---|---|---|---|
| `key` | `text` | — | Idempotency key. Primary key |
| `response_code` | `integer` | — | Response code |
| `response_body` | `jsonb` | `'{}'` | Response body |
| `created_at` | `timestamptz` | `now()` | Creation date |

The `idx_operations_inbox_created_at` index — on `created_at`.

## Countries (`countries`)

Static country reference table. It is filled on the first start. Names are stored in Latin script (English); there are no translations in the database.

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | `serial` | — | Primary key |
| `code` | `varchar(2)` | — | ISO 3166-1 alpha-2 country code. Unique value |
| `name` | `varchar(100)` | — | Country name in English |

## Lots (`item_lots`)

Minimal reference table for future lot tracking. The lot model is not fixed yet, so the table contains only required fields. There is intentionally no reference from `storage.lot_id`.

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | `bigserial` | — | Primary key |
| `name` | `text` | — | Lot name or number |

## Serials (`item_serials`)

Reference table for serialized items for future tracking. There are no foreign keys. Only `id` and `name` are required.

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | `bigserial` | — | Primary key |
| `name` | `text` | — | Serial display name or value |
| `item_id` | `bigint` | `NULL` | Item ID |
| `lot_id` | `bigint` | `NULL` | Lot ID (`item_lots.id`) |
| `serial_no` | `text` | `NULL` | Serial number |
| `manufactured_at` | `date` | `NULL` | Manufacture date |
| `expires_at` | `date` | `NULL` | Expiry date |
| `packaging` | `text` | `NULL` | Packaging |
| `country_id` | `integer` | `NULL` | Country ID (`countries.id`) |

The `idx_item_serials_item_id` index — on `item_id`.

## Logistic Units (`logistic_units`)

It stores boxes and pallets with SSCC codes.

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | `bigserial` | — | Primary key |
| `sscc` | `varchar(32)` | — | SSCC code or internal location code. Unique value |
| `parent_id` | `bigint` | `NULL` | Parent package (`logistic_units.id`) |
| `location_id` | `bigint` | `NULL` | Current storage cell |
| `unit_type` | `varchar(20)` | `'BOX'` | Package type: `PALLET`, `BOX`, `TOTE` |
| `status` | `varchar(20)` | `'SEALED'` | Status: `SEALED`, `OPENED`, `SHIPPED` |
| `receipt_id` | `bigint` | `NULL` | Receipt document |
| `shipment_id` | `bigint` | `NULL` | Shipment document |
| `created_at` | `timestamptz` | `now()` | Creation date |
| `updated_at` | `timestamptz` | `now()` | Change date |

Indexes:

- `idx_logistic_units_location` — on `location_id`;
- `idx_logistic_units_parent` — on `parent_id`.

## Marking Codes and Serial Codes (`track_codes`)

It stores marking codes and serial codes. The `serial_id` column links a code to a serial.

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | `bigserial` | — | Primary key |
| `product_id` | `bigint` | — | Item ID |
| `serial_id` | `bigint` | `NULL` | Serial ID (`item_serials.id`). There is no foreign key |
| `code_type` | `varchar(20)` | `'GS1_DM'` | Code type: `GS1_DM`, `SERIAL`, `IMEI` |
| `unique_key` | `varchar(128)` | — | Normalized unique code key. Unique value |
| `raw_code` | `text` | — | Full code string |
| `gtin` | `varchar(14)` | `NULL` | GTIN from AI (01) |
| `serial_number` | `varchar(64)` | `NULL` | Serial number from AI (21) |
| `batch_lot` | `varchar(32)` | `NULL` | Lot number from AI (10) |
| `expiry_date` | `date` | `NULL` | Expiry date from AI (17) |
| `logistic_unit_id` | `bigint` | `NULL` | Package (`logistic_units.id`) |
| `location_id` | `bigint` | `NULL` | Storage cell |
| `status` | `varchar(20)` | `'IN_STOCK'` | Code status |
| `receipt_id` | `bigint` | `NULL` | Receipt document |
| `shipment_id` | `bigint` | `NULL` | Shipment document |
| `created_at` | `timestamptz` | `now()` | Creation date |
| `updated_at` | `timestamptz` | `now()` | Change date |

Indexes:

- `idx_track_codes_product_status` — on `product_id`, `status`;
- `idx_track_codes_shipment` — on `shipment_id`;
- `idx_track_codes_receipt` — on `receipt_id`;
- `idx_track_codes_logistic_unit` — on `logistic_unit_id`;
- `idx_track_codes_gtin` — on `gtin`;
- `idx_track_codes_serial_id` — on `serial_id`.

## Marking Code Events (`track_code_events`)

It stores an audit trail of item movement.

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | `bigserial` | — | Primary key |
| `track_code_id` | `bigint` | — | Reference to a code (`track_codes.id`). Events are deleted with the code |
| `event_type` | `varchar(30)` | — | Event type |
| `old_status` | `varchar(20)` | `NULL` | Previous status |
| `new_status` | `varchar(20)` | — | New status |
| `doc_type` | `varchar(30)` | `NULL` | Document type |
| `doc_id` | `bigint` | `NULL` | Document ID |
| `location_id` | `bigint` | `NULL` | Storage cell |
| `user_id` | `bigint` | `NULL` | User ID |
| `created_at` | `timestamptz` | `now()` | Event date |

Indexes:

- `idx_track_code_events_code_id` — on `track_code_id`;
- `idx_track_code_events_doc` — on `doc_type`, `doc_id`.
