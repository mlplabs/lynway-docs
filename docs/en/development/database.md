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
| `quantity` | `integer` | `NULL` | Quantity. Receipt and issue have opposite signs |
| `created_by` | `integer` | `NULL` | ID of the user who performed the operation |

The `chk_storage_location` constraint requires `whs_id` and `zone_id` to be filled, and at least one object to be specified: `container_id` or `item_id`.

Indexes:

- `idx_storage_balance` — on `zone_id`, `cell_id`, `container_id`, `item_id`;
- `idx_storage_item` — on `item_id`;
- `idx_storage_container` — on `container_id`;
- `idx_storage_row_id` — on `row_id`.

## Print Agents (`agents`)

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | `bigserial` | — | Primary key |
| `name` | `varchar(100)` | `NULL` | Agent name |
| `created_by` | `integer` | `NULL` | ID of the user who created the record |
| `updated_by` | `integer` | `NULL` | ID of the user who changed the record |
| `token` | `text` | `NULL` | Agent access token. Unique value |

## Printers (`printers`)

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | `serial` | — | Primary key |
| `agent_id` | `text` | — | Print agent ID |
| `cups_name` | `text` | — | Printer name in CUPS |
| `display_name` | `text` | — | Printer display name |
| `is_online` | `boolean` | `true` | Printer is online |
| `last_seen_at` | `timestamptz` | `now()` | Time of the last agent response |
| `created_by` | `integer` | `NULL` | ID of the user who created the record |
| `updated_by` | `integer` | `NULL` | ID of the user who changed the record |

The `agent_id`, `cups_name` pair must be unique.

## Print Jobs (`print_jobs`)

| Column | Type | Default | Description |
|---|---|---|---|
| `id` | `bigserial` | — | Primary key |
| `printer_id` | `integer` | `NULL` | Reference to the printer (`printers.id`) |
| `print_type` | `integer` | `NULL` | Print type: `1` — A4, `2` — thermal printer |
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
| `created_at` | `timestamptz` | `now()` | Creation date |
| `updated_at` | `timestamptz` | `now()` | Change date |
| `created_by` | `integer` | `NULL` | ID of the user who created the record |
| `updated_by` | `integer` | `NULL` | ID of the user who changed the record |

## Operation Idempotency (`operations_inbox`)

This table stores responses to requests with the `Idempotency-Key` header.

| Column | Type | Default | Description |
|---|---|---|---|
| `key` | `text` | — | Idempotency key. Primary key |
| `response_code` | `integer` | — | Response code |
| `response_body` | `jsonb` | `'{}'` | Response body |
| `created_at` | `timestamptz` | `now()` | Creation date |

The `idx_operations_inbox_created_at` index — on `created_at`.
