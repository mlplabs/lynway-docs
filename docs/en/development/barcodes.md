# Barcodes

A single Smart Payload format is used for labels and scanning.

- Item: `wms://itm/{id_or_code}`
- Zone or cell: `wms://cel/{code}`
- Container or LPN: `wms://cnt/{code}`

The Android app determines the object type by the prefix. For example, it will not allow scanning an item into the "Target Cell" field.

Factory barcodes (EAN-13 and others) are sent to the API as-is.
