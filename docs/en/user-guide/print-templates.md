# Print Templates

A print template defines the appearance of a label or an A4 document: which fields, barcodes, frames, and tables are printed and where they are placed on the page. The template catalog is stored in the WMS database and is shared by all users and print agents. Local files on the print agent computer can only be used as a cache or backup and do not replace templates from WMS.

The rules for composing a JSON template, element parameters, and examples are described in [Template JSON Format](template-format.md).

## Print Types

Each template has a print type. It determines what the template is used for and which device prints it:

| Print type (`print_type`) | Purpose | Device | Media |
|---|---|---|---|
| `cell.label` | Cell label | Thermal printer | Label |
| `item.label` | Item label | Thermal printer | Label |
| `container.label` | Container label | Thermal printer | Label |
| `employee.badge` | Employee badge | Thermal printer | Label |
| `document.a4` | A4 document | Office printer | A4 sheet |

For labels, the physical media size is defined by the `width_mm` and `height_mm` fields in the JSON template. For an A4 document, the size is defined by the page orientation: `P` is portrait (210 × 297 mm), and `L` is landscape (297 × 210 mm).

## Catalog in the UI

The catalog is available under **Administration → Print Templates**. There is also a "Print Templates" card on the administrator desktop.

The list shows the following columns:

- **Name** — the template name in the catalog;
- **Print type** — one of the types from the table above;
- **Media** — the media kind and size: label or A4 document, width and height in millimeters;
- **Updated** — the date and time of the last save.

The list can be filtered by print type and searched by name, type, or media. Search and filtering run in the browser over the already loaded list.

### Initial Templates

On the first WMS start, the system creates five ready-to-use templates and binds them to the corresponding print types:

| Name | Print type | Media |
|---|---|---|
| Ячейка 58x40 | `cell.label` | Label 58 × 40 mm |
| Товар 58x40 | `item.label` | Label 58 × 40 mm |
| Контейнер 58x40 | `container.label` | Label 58 × 40 mm |
| Бейдж сотрудника 90x60 | `employee.badge` | Label 90 × 60 mm |
| Документ A4 | `document.a4` | A4 document 210 × 297 mm |

These are ordinary templates: you can edit, clone, and delete them. The system does not restore deleted or modified initial templates on restart or update. Therefore, it is convenient to make a copy before editing an initial template.

## Creating a Template

1. Click **New template**. The editor opens on the right, while the list remains on the left.
2. Enter the template **name**.
3. Select the **print type**. It is selected when the template is created and becomes locked in the UI after saving. If you need a template of another type, clone it.
4. The editor automatically fills the **JSON template** field with a valid starter for the selected type. You can edit or completely replace the starter.
5. Edit the JSON. The **Format** button (the icon in the JSON field header) aligns indentation and line breaks, but does not save or validate the template on the server.
6. If needed, open the **Preview** tab to validate the JSON and see a schematic layout.
7. Click **Save**. The server validates the name, print type, JSON, and element geometry. If there is an error, its message appears inline in the editor and the template is not saved.

The Save button is enabled only when there are unsaved changes and both the name and JSON are filled in.

## Editing, Cloning, and Deleting

Click a row in the list to open the template in the right sidebar. The **Template** tab contains the name, print type, and JSON; the **Preview** tab shows the layout.

- **Editing** overwrites the current template. No version history is kept: after saving, the previous state is not stored. If you need to keep the original variant, clone the template first.
- **Cloning** is available for a saved template via the copy icon button in the editor footer. An unsaved copy is created with a name like `Исходное имя (копия)`, the same print type, and the same JSON. Before saving, you can change the name, print type, and JSON. After saving, the copy becomes a separate template and the original remains unchanged.
- **Deleting** is available via the trash icon button in the editor footer and requires confirmation. Print settings that referenced the deleted template are not reassigned automatically. Until another template is selected for the print type, printing of that type reports that the template is not found.
- **Closing** the editor with unsaved changes requires confirmation. Clicking Cancel or the close icon also asks for confirmation if there are changes.

After changes have been saved, reopening the template shows the current state from the database.

## Preview

Preview is server-side validation of the template plus a schematic SVG layout. It does not consume paper and does not send a print job to a printer.

- For an opened saved template, preview is requested automatically. It is also refreshed after saving.
- If you edit the JSON, the preview is marked as stale. When you switch to the Preview tab or click **Check and refresh**, it is rebuilt from the current editor text.
- The preview panel shows the media kind and dimensions obtained from the JSON template.
- The schematic layout is built at real millimeter scale. The grid step is 10 × 10 mm, and the dimensions are shown in the bottom-right corner.
- Block colors help you navigate the layout: blue for text blocks, green for linear barcodes, purple for QR and DataMatrix, a cyan dashed outline for a table area, and dark gray lines for `rect` frames and `line` separators.
- Preview shows variable names and static text as-is, without real data. Barcodes in the schematic are symbolic and are not intended for scanning. Text inside blocks is clipped to the block width, which helps you check whether there is enough room for text.
- If the JSON is invalid or elements extend beyond the media edges, the validation error is shown on both the preview tab and the template tab.

## Binding to a Print Type

The catalog itself has no "default template" flag. A print type is bound to a template in print settings using the inherited setting `print.template.<print_type>`, for example `print.template.cell.label`. The setting value is the template ID from the catalog.

- After the first start, each print type is already bound to its initial template.
- If the setting is absent, no template is selected for that print type: the system does not silently substitute another template.
- An explicit `null` value means "template disabled" and also does not trigger substitution of another template.
- The template must match the print type. If the setting points to a template of another type or to a deleted template, printing fails with an error instead of using another template.
- Cloning and editing a template do not change the binding. To use a new template, assign it to the required print type in print settings.

Print settings are inherited according to the regular WMS rules: base, preset, and workplace. Therefore, a template can be set both globally and separately for a zone or workplace, if print settings support it.

## Template and Print Job

When a print job is created, it stores a snapshot of the template and print parameters at that moment. Later changes to or deletion of the template, as well as changes to print settings, do not affect an already created job: it is printed according to its snapshot. New jobs use the current version of the template.

The system does not scale a template to fit another media size and does not automatically reroute a job to another printer. If a template is missing or not found, the printer media does not match the template size, or the printer is unavailable, the job fails and requires manual action: select a suitable printer, load the required media, or choose another template.

## Common Issues

| Message or situation | Cause | What to do |
|---|---|---|
| Template name is required | The name field is empty | Fill in the name |
| Invalid JSON | JSON syntax error in the editor | Fix the JSON; the Format button helps with indentation issues |
| Template validation error | Unknown element type, element extends beyond the edge, empty `value`, invalid alignment, table column widths exceed the table width, etc. | Fix the elements according to the error text; see [Template JSON Format](template-format.md#validation-and-restrictions) for details |
| No template selected | No `print.template.<print_type>` binding is configured | Assign a template in print settings |
| Template not found | The setting references a deleted template or a template of another type | Select an existing template of the required type in print settings |
| Media mismatch | The printer media kind or size does not match the template dimensions | Load suitable media or choose a template for the currently loaded media; dimensions are never scaled |
| Printer unavailable | The printer is turned off, offline, or not registered by the agent | Check the agent and printer, then select the printer manually |

## CE and EE Editions

The Community Edition (CE) includes creating, editing, and deleting templates without a limit, a JSON editor with formatting, server-side validation, schematic SVG preview, basic elements, and regular batch printing.

The Extended Edition (EE) additionally provides preview with real data, a visual builder, advanced elements, custom fonts and images, folders, access rights, audit, and print automation. The JSON template format remains the same.
