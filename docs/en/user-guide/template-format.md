# Template JSON Format

A JSON template describes the layout of a label or an A4 document. One template contains root media parameters and an `elements` array. All coordinates and dimensions are specified in millimeters from the top-left corner of the page.

Creating and editing templates in the UI is described in [Print Templates](print-templates.md).

## General Rules

- A template is a valid UTF-8 JSON object.
- The root fields `width_mm`, `height_mm`, `orientation`, and `elements` depend on the template kind: label or A4 document. The kind is determined by the template print type.
- The JSON `name` field is optional and descriptive. The template name in the catalog is a separate field and does not depend on `name` inside the JSON.
- Elements must fit within the media. The validation tolerance at media edges is 0.05 mm.
- Unknown JSON fields are ignored and are not used in printing.
- Use the Preview tab in the template editor for validation and a schematic layout check.

## Label Template

Root fields for a label:

| Field | Type | Required | Description |
|---|---|---|---|
| `name` | string | no | Descriptive template name |
| `width_mm` | number | yes | Label width in millimeters, greater than 0 |
| `height_mm` | number | yes | Label height in millimeters, greater than 0 |
| `elements` | array | yes | Non-empty list of layout elements |

The label size from `width_mm` and `height_mm` becomes the expected media for printing. The printer must be loaded with a label of the same size; a template is never scaled to fit another size.

Supported element types: `text`, `ean_13`, `ean_8`, `ean`, `barcode_128`, `qr`, `datamatrix`, `rect`.

Example of a 58 × 40 mm label:

```json
{
  "name": "Item label 58x40",
  "width_mm": 58,
  "height_mm": 40,
  "elements": [
    {
      "type": "rect",
      "x": 1, "y": 1, "w": 56, "h": 38
    },
    {
      "type": "text",
      "x": 2.5, "y": 2.5, "w": 53, "h": 8,
      "font_size": 8,
      "bold": true,
      "value": "{{.Title}}"
    },
    {
      "type": "text",
      "x": 2.5, "y": 11, "w": 36, "h": 4,
      "font_size": 7,
      "value": "SKU: {{.Article}}"
    },
    {
      "type": "ean_13",
      "x": 2, "y": 17, "w": 36, "h": 19,
      "value": "{{.Barcode}}"
    },
    {
      "type": "qr",
      "x": 40, "y": 17, "w": 16, "h": 16,
      "ecc": "M",
      "value": "{{.QRUrl}}"
    }
  ]
}
```

## A4 Document Template

Root fields for an A4 document:

| Field | Type | Required | Description |
|---|---|---|---|
| `name` | string | no | Descriptive template name |
| `orientation` | string | no | Page orientation: `P` for portrait (default), `L` for landscape |
| `elements` | array | yes | Non-empty list of layout elements |

Page dimensions depend on orientation: `P` is 210 × 297 mm, and `L` is 297 × 210 mm. The `width_mm` and `height_mm` fields are not used for A4.

Supported element types: the same as for labels, plus `line` and `table`.

Static elements and tables are printed on the first page. If table rows do not fit within the allocated height `h` or within the page, the table automatically continues on the following pages with a repeated header. Other elements are not repeated on additional pages.

Example of an A4 packing list:

```json
{
  "name": "Packing list A4",
  "orientation": "P",
  "elements": [
    {
      "type": "text",
      "x": 15, "y": 15, "w": 135, "h": 10,
      "font_size": 16,
      "bold": true,
      "value": "PACKING LIST No. {{.OrderNumber}}"
    },
    {
      "type": "text",
      "x": 15, "y": 27, "w": 135, "h": 12,
      "font_size": 10,
      "value": "Customer: {{.Customer}}\nShip date: {{.Date}}"
    },
    {
      "type": "qr",
      "x": 165, "y": 12, "w": 30, "h": 30,
      "ecc": "M",
      "value": "{{.OrderQR}}"
    },
    {
      "type": "line",
      "x": 15, "y": 46, "w": 180, "h": 0
    },
    {
      "type": "table",
      "x": 15, "y": 52, "w": 180, "h": 215,
      "font_size": 9,
      "row_height": 7,
      "items_key": "Items",
      "columns": [
        { "header": "No.", "width": 15, "align": "C", "value": "{{.Num}}" },
        { "header": "SKU", "width": 40, "align": "L", "value": "{{.Article}}" },
        { "header": "Item name", "width": 95, "align": "L", "value": "{{.Title}}" },
        { "header": "Qty", "width": 30, "align": "R", "value": "{{.Qty}} pcs" }
      ]
    }
  ]
}
```

## Elements

### Common Element Fields

| Field | Type | Required | Description |
|---|---|---|---|
| `type` | string | yes | Element type |
| `x` | number | yes | Left offset in mm, not less than 0 |
| `y` | number | yes | Top offset in mm, not less than 0 |
| `w` | number | yes | Block width in mm, greater than 0 |
| `h` | number | yes | Block height in mm, greater than 0 |
| `value` | string | yes, except for `rect` and `line` | Text or a template with variable substitutions |

For the `line` element, `w` and `h` specify the endpoint offset rather than a block size; see below.

### Element Types

| `type` | Purpose | Notes |
|---|---|---|
| `text` | Regular or bold text | Wraps lines within width `w`, supports alignment and Cyrillic text |
| `ean_13` | EAN-13 barcode | Accepts 12 or 13 digits; the 13th check digit is calculated automatically |
| `ean_8` | EAN-8 barcode | Accepts 7 or 8 digits |
| `ean` | Generic EAN | The EAN-8 or EAN-13 format is determined by value length |
| `barcode_128` | Linear Code-128 barcode | Suitable for internal SKUs, serial numbers, and alphanumeric codes; no digits are printed under the barcode |
| `qr` | QR code | Square code; fits into the `w × h` block by its smaller side and automatically gets a white quiet zone |
| `datamatrix` | DataMatrix code | For marking codes, including GS1; use `\u001d` in JSON for the GS separator |
| `rect` | Rectangular frame | 0.2 mm outline; `value` is not required |
| `line` | Separator line (A4 only) | 0.2 mm segment from `(x, y)` to `(x + w, y + h)` |
| `table` | Table (A4 only) | Prints rows from a data array and continues them on following pages |

### Additional Parameters

| Field | Type | Default | Applies to | Description |
|---|---|---|---|---|
| `font_size` | number | `8` for labels, `10` for A4 text, `9` for A4 tables | `text`, `table` | Font size in points, not less than 0 |
| `bold` | boolean | `false` | `text` | Bold typeface |
| `align` | string | `L` | `text`, `table` columns | Alignment: `L` left, `C` center, `R` right |
| `show_text` | boolean | `true` | `ean_13`, `ean_8`, `ean` | Show digits under the barcode |
| `ecc` | string | `M` | `qr` | QR error correction level: `L` 7%, `M` 15%, `Q` 25%, `H` 30% |
| `items_key` | string | — | `table` | Required key in the print data containing the table row array |
| `row_height` | number | `6.5` | `table` | Row height in mm; 0 means the default, negative values are not allowed |
| `columns` | array | — | `table` | Required list of table columns |

### Table Parameters

Each column in `columns` is an object with the following fields:

| Field | Type | Required | Description |
|---|---|---|---|
| `header` | string | no | Column header; printed in the header and repeated on new pages |
| `width` | number | yes | Column width in mm, greater than 0 |
| `align` | string | no | Alignment `L`, `C`, or `R`, default `L` |
| `value` | string | no | Cell text or a template using row fields |

The sum of all column `width` values must not exceed the table width `w`. If the sum is greater, validation returns an error.

The `items_key` value points to a field in the print data that contains an array of objects. For each array row, substitutions in column `value` are resolved from that row's fields, not from the root document data.

### Line Parameters (`line`)

- `x`, `y` — line start coordinates;
- `w`, `h` — endpoint offset, both values not less than 0;
- horizontal line: `h: 0`; vertical line: `w: 0`;
- the line must lie entirely within the A4 page;
- `value` is not required.

## Variable Substitution

In `value`, you can mix static text and variables. The syntax is Go templates (`text/template`):

- `"{{.Title}}"` — substitute the value of field `Title`;
- `"SKU: {{.Article}} | Size: {{.Size}}"` — combine text and several fields;
- `"Made in Russia"` — print fixed text;
- `"{{if .Article}}SKU: {{.Article}}{{else}}No SKU{{end}}"` — conditional output.

Field names are case-sensitive. If a field is missing from the supplied data, printing substitutes `<no value>`; therefore, make sure the fields used in the template are actually passed for the given print type. The exact set of fields depends on what is being printed; the examples use `Title`, `Code`, `Article`, `Barcode`, `QRUrl`, `OrderNumber`, `Customer`, `Date`, `Items`, and other fields as appropriate.

In JSON strings, a line break is written as `\n`, quotes are escaped as `\"`, and the GS separator for DataMatrix is written as `\u001d`.

## Validation and Restrictions

Before saving and when building a preview, the server checks the template:

- the JSON must parse correctly;
- the `elements` array must not be empty;
- element types must be supported for the given template kind;
- `x` and `y` must not be negative;
- `w` and `h` must be greater than 0 (zero offsets are allowed for `line`);
- elements and lines must not extend beyond the media or A4 page edges;
- `font_size`, `row_height`, and line offsets must not be negative;
- `align` must be `L`, `C`, or `R`, and `ecc` must be `L`, `M`, `Q`, or `H`;
- `value` must be filled in for all elements except `rect` and `line`;
- template syntax in `value` and table columns must be valid;
- a table must have a non-empty `items_key` and a non-empty `columns` array, and the sum of column widths must not exceed `w`.

Validation does not substitute real data and does not check barcode contents. EAN/Code-128 value length and correctness, the presence of a row array under `items_key`, and field types are checked during printing; an error in such data causes the print job to fail.

## Recommendations

### Labels

- Leave 1–2 mm margins at the edges to compensate for label feed play in a thermal printer.
- For reliable scanning, make QR and DataMatrix codes at least 12–15 mm per side.
- For EAN-13 with digits, a width of at least 30–35 mm and a height of 16–18 mm is recommended.
- For EAN-13, pass 12 digits without the check digit or 13 digits with a valid check digit. For EAN-8, pass 7 or 8 digits.
- Avoid printing a separate text copy of the barcode value when `show_text` is enabled; otherwise, the caption is duplicated.

### A4 Documents

- Leave at least 10–15 mm margins on each side: office printers have a non-printable area of 4–6 mm.
- With 15 mm margins, the usable width of a portrait page is 180 mm (210 − 15 − 15). The sum of table column widths must not exceed this width.
- Make sure table height `h` leaves room for the header and at least one row; the remaining rows continue on following pages.
- In landscape orientation `L`, page width and height are swapped: 297 × 210 mm.
