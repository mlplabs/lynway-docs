# Warehouse Topology

## Terms

* **Warehouse** — a physical warehouse.
* **Warehouse zone** — a logical area of the warehouse for specific operations: receiving, storage, or dispatch.
* **Section (block)** — a group of passages.
* **Passage** — an aisle between rows of racks.
* **Rack** — a rack structure along a passage.
* **Floor** — a tier (shelf level) by height.
* **Cell number** — a sequence number of a cell on a shelf.
* **Cell** — a specific addressed storage location.
* **Container** — a container (box, pallet, tray) that holds or moves items or other containers.

---

## Warehouse Topology

Warehouse topology defines a coordinate grid for addressing, stock lookup, and picking route planning.

Each warehouse usually has 3 basic zone types:

* **Receiving zone (`RECEIVING`)** — entry point where items are put on record.
* **Storage zone (`STORAGE`)** — main placement and storage area where picking is performed.
* **Dispatch zone (`DISPATCH`)** — consolidation, sorting, and write-off area for dispatch.

> *Note:* in the Community Edition (CE), free movement mode allows direct operations between any available zones and cells. The strict `Receiving → Storage → Dispatch` flow is used in task mode (EE).

Receiving and dispatch zones are usually located on opposite sides of the warehouse, with storage zones between them. This provides a straight flow of goods without counter-flows.

Inside a zone, cells are organized by a coordinate hierarchy: **Section → Passage → Rack → Floor → Cell number**.
* Racks along a passage are usually marked by even and odd sides, and numbering starts from the beginning of the passage.
* When searching for stock and building a picking route, the system sorts cells from lower coordinates to higher ones (by section, passage, rack, floor, and cell number). This lets an employee follow the route without extra returns.

---

## Cell Naming

By default, a cell name is built from its topology coordinates in the warehouse:
```
Example: 02-1-03-004-05-06
         02 — zone code (`01–99`)
          1 — section / block (`0–9`)
           03 — passage number (`01–99`)
            004 — rack number (`001–999`)
              05 — floor / tier (`01–99`)
                06 — cell sequence number on the shelf (`01–99`)
```
The name is built using the `WHS_CELL_NAME_TEMPLATE` template (see [Configuration](../getting-started/configuration.md)). The template uses named fields `{zone}`, `{section}`, `{passage}`, `{rack}`, `{floor}`, `{number}`; some fields can be omitted.

A cell name can be replaced with any custom name (for example, for small warehouses or virtual storage locations). This does not break system operation, but search and routing still use the numeric topology coordinates.

> **Important:** if you remove a field that distinguishes cells (for example, section or passage) from the template, several cells may get the same name. This can be confusing on printed labels and in lists. For a small warehouse or personal storage this is acceptable: for example, if you work within one passage, you can omit the section and passage, and if you use one zone, you can omit the zone as well.

---

## Storage and Non-Addressed Mode

* **Addressed and non-addressed modes (Zero-Config):**
    * If a zone has **no working cells**, the zone works in non-addressed mode: items and containers are placed at the zone level without a cell (`cell_id = NULL`).
    * If a zone has **at least one working cell**, strict addressing applies: placing into such a zone without a specific cell is not allowed.
    * *(Future CE versions may assign static address labels to items or containers).*
* **Container nesting:** a cell or a non-addressed zone can store either a single item directly or a container. Containers support unlimited nesting (for example: pallet → box → tray → item).
* **Size and weight control *(EE only)*:** cells can have dimensions and usable volume for automatic storage location selection, and shelves can have a maximum weight limit based on current stock.

---

## Cell Properties and Types

### In CE
Cells are divided into **working** and **service** cells:
* **Working cells** participate in standard operations and appear in location selection lists.
* **Service cells** are ignored when determining zone addressing. Items can be moved in or out of them only by a direct manual operation (for example, by scanning the cell barcode).

All cells (both working and service) have two lock flags:
* **Inbound lock (`not_allowed_in`)** — forbids any inbound moves and receiving into the cell.
* **Outbound lock (`not_allowed_out`)** — forbids any outbound moves and picking from the cell.

### Future EE versions
Special cell types are planned:
* **Reserve cells (high-bay storage)** — upper-tier cells that require a task for special equipment (reach truck / stacker) for picking or placement.
* **Picking / consolidation cells** — special locations in the dispatch zone for order distribution and assembly.

---

## Warehouse Operations and Stock Movement

All stock changes are recorded in a single movement ledger (`storage`).
Every operation is atomic: a move is recorded with two entries (writing off the source `-quantity` and adding to the destination `+quantity` with a shared operation ID), while receiving and dispatch use a single entry.

#### Basic Operations (Movement Matrix)

1. **Item operations:**
    * **Receiving (`ReceiveItem`)** — initial posting of an item into a zone, cell, or container.
    * **Move (`MoveItem`)** — moving an item between any coordinates: zone ↔ cell ↔ container (including moving between different containers).
    * **Dispatch / write-off (`DispatchItem`)** — removing an item from stock through the system dispatch zone (`DISPATCH`).

2. **Container operations (container math):**
    * **Initial placement (`PlaceContainer`)** — placing a new root container into the warehouse (into a zone or cell).
    * **Move (`MoveContainer`)** — moving a root container to a new location. When an external container is moved, **all nested containers and items are moved automatically** in one transaction.
    * **Nest (`NestContainer`)** — placing one container inside another with a check for circular nesting.
    * **Unnest (`UnnestContainer`)** — taking a nested container out and placing it into a target zone or cell (the container becomes an independent root container).
    * **Dispatch / write-off (`DispatchContainer`)** — removing a container together with all nested contents from stock.

#### Operation Rules

* **Zone addressing check:** when placing or moving into a target zone, the system checks whether the zone has working cells (`has_cells`). If the zone has at least one working cell, an operation without a specific cell is blocked (except for the system dispatch zone `DISPATCH`).
* **Cell lock check:** before every posting, the system checks `not_allowed_out` on the source cell and `not_allowed_in` on the target cell.
* **Free mode (CE) and task mode (EE):**
    * In the Community Edition (**CE**), all operations use **one-step free movement** (one item or one container per operation directly from source to destination).
    * In **EE**, **employee carry bins (`CARRY`)** for collecting several positions in sequence and a **task engine** (`Receiving`, `Putaway`, `Picking`, `Dispatch`) with stock reservation for picking are added.
* **Idempotency:** every client operation includes a unique key (`Idempotency-Key`), which prevents duplicate postings when mobile connections drop.
