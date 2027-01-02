# Схема базы данных PostgreSQL

Таблицы создаются встроенными миграциями при старте сервиса. Миграции находятся в репозитории бэкенда в каталоге `migrations/wms_db`.

## Склады (`warehouses`)

При первом запуске создается один склад. Его название зависит от `DEFAULT_LANG`: `Мой склад` для `ru` или `My warehouse` для `en`.

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `serial` | — | Первичный ключ |
| `name` | `varchar(100)` | — | Название склада |
| `created_by` | `integer` | `NULL` | ID пользователя, создавшего запись |
| `updated_by` | `integer` | `NULL` | ID пользователя, изменившего запись |

## Зоны склада (`zones`)

При первом запуске создаются три зоны. Их названия зависят от `DEFAULT_LANG`: `Приемка`, `Хранение`, `Отгрузка` для `ru` или `Receiving`, `Storage`, `Dispatch` для `en`.

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `serial` | — | Первичный ключ |
| `name` | `varchar(100)` | — | Название зоны |
| `type` | `varchar(20)` | — | Тип зоны: `RECEIVING`, `STORAGE`, `DISPATCH`. В будущем: `QUARANTINE`, `DEFECT` |
| `is_system` | `boolean` | `false` | Системная зона. Создается вместе со складом, ее нельзя удалить |
| `warehouse_id` | `integer` | — | Ссылка на склад (`warehouses.id`) |
| `created_by` | `integer` | `NULL` | ID пользователя, создавшего запись |
| `updated_by` | `integer` | `NULL` | ID пользователя, изменившего запись |

## Ячейки и адреса хранения (`cells`)

Ячейка — конкретное место хранения внутри зоны. Координаты задают адрес ячейки на складе.

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `bigserial` | — | Первичный ключ |
| `name` | `varchar(50)` | `''` | Наименование ячейки |
| `whs_id` | `integer` | `0` | ID склада |
| `zone_id` | `integer` | `0` | Ссылка на зону (`zones.id`) |
| `passage_id` | `integer` | `0` | Проезд или проход |
| `rack_id` | `integer` | `0` | Стеллаж или полка |
| `section_id` | `integer` | `0` | Секция (блок) — группировка проездов |
| `floor` | `integer` | `0` | Этаж или ярус |
| `number` | `integer` | `0` | Порядковый номер на стеллаже |
| `sz_length` | `integer` | `0` | Длина ячейки. Задел на v1.2 |
| `sz_width` | `integer` | `0` | Ширина ячейки. Задел на v1.2 |
| `sz_height` | `integer` | `0` | Высота ячейки. Задел на v1.2 |
| `sz_volume` | `numeric(8, 3)` | `0` | Объем ячейки. Задел на v1.2 |
| `sz_uf_volume` | `numeric(8, 3)` | `0` | Полезный объем ячейки. Задел на v1.2 |
| `sz_weight` | `numeric(8, 3)` | `0` | Допустимый вес для ячейки. Задел на v1.2 |
| `is_size_free` | `boolean` | `false` | Ячейка без ограничений по размеру |
| `is_weight_free` | `boolean` | `false` | Ячейка без ограничений по весу |
| `not_allowed_in` | `boolean` | `false` | Запрет размещения в ячейку |
| `not_allowed_out` | `boolean` | `false` | Запрет отбора из ячейки |
| `is_service` | `boolean` | `false` | Служебная ячейка |
| `created_by` | `integer` | `NULL` | ID пользователя, создавшего запись |
| `updated_by` | `integer` | `NULL` | ID пользователя, изменившего запись |

Индексы:

- `idx_cells_zone_service` — по `zone_id`, `is_service`;
- `idx_cells_hierarchy` — по `whs_id`, `zone_id`, `section_id`, `passage_id`, `rack_id`, `floor`, `number`.

## Контейнеры и тара (`containers`)

Контейнер — тара для хранения товара или других контейнеров.

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `bigserial` | — | Первичный ключ |
| `name` | `text` | `NULL` | Название контейнера |
| `type` | `integer` | `0` | Тип контейнера |
| `parent_id` | `integer` | `0` | Родительский контейнер. `0` означает внешний контейнер |
| `root_id` | `integer` | `NULL` | ID корневого контейнера всей вложенной структуры |
| `depth` | `integer` | `0` | Уровень вложенности. `0` — внешний контейнер |
| `created_by` | `integer` | `NULL` | ID пользователя, создавшего запись |
| `updated_by` | `integer` | `NULL` | ID пользователя, изменившего запись |

Индексы:

- `idx_containers_root` — по `root_id`;
- `idx_containers_parent` — по `parent_id`.

## Производители (`manufacturers`)

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `serial` | — | Первичный ключ |
| `name` | `text` | — | Название производителя. Уникальное значение |
| `created_by` | `integer` | `NULL` | ID пользователя, создавшего запись |
| `updated_by` | `integer` | `NULL` | ID пользователя, изменившего запись |

Индекс `idx_manufacturers_name_trgm` ускоряет поиск по названию через `pg_trgm`.

## Номенклатура (`items`)

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `bigserial` | — | Первичный ключ |
| `name` | `text` | — | Название товара. Поиск идет через `pg_trgm` |
| `manufacturer_id` | `integer` | `NULL` | Ссылка на производителя (`manufacturers.id`) |
| `sku` | `text` | `NULL` | Артикул |
| `barcode` | `text` | `NULL` | Заводской штрихкод. Уникальное значение |
| `description` | `text` | `NULL` | Описание товара |
| `tags` | `text[]` | `'{}'` | Теги товара |
| `attributes` | `jsonb` | `'{}'` | Дополнительные атрибуты: цвет, бренд и другие |
| `created_at` | `timestamptz` | `now()` | Дата создания |
| `updated_at` | `timestamptz` | `now()` | Дата изменения |
| `created_by` | `integer` | `NULL` | ID пользователя, создавшего запись |
| `updated_by` | `integer` | `NULL` | ID пользователя, изменившего запись |

Индексы:

- `idx_items_name_trgm` — поиск по названию через `pg_trgm`;
- `idx_items_tags` — поиск по тегам;
- `idx_items_attributes` — поиск по атрибутам;
- `idx_items_barcode_unique` — уникальный индекс по `LOWER(TRIM(barcode))` для непустых штрихкодов.

## Фото товаров (`item_images`)

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `serial` | — | Первичный ключ |
| `item_id` | `integer` | — | Ссылка на товар (`items.id`). При удалении товара фото удаляются |
| `file_path` | `text` | — | Путь к файлу изображения |
| `mime_type` | `text` | `'image/jpeg'` | MIME-тип изображения |
| `sort_order` | `integer` | `0` | Порядок показа |
| `created_at` | `timestamptz` | `now()` | Дата загрузки |

Индекс `idx_item_images_item_id` — по `item_id`, `sort_order`, `id`.

## Регистр движений (`storage`)

В этой таблице хранятся все изменения остатков.

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `row_id` | `varchar(36)` | `''` | ID складской операции |
| `row_time` | `timestamptz` | `now()` | Время записи |
| `whs_id` | `integer` | `NULL` | ID склада |
| `zone_id` | `integer` | `NULL` | ID зоны |
| `cell_id` | `integer` | `NULL` | Ссылка на ячейку (`cells.id`) |
| `container_id` | `integer` | `NULL` | ID контейнера |
| `item_id` | `integer` | `NULL` | ID товара |
| `lot_id` | `bigint` | `NULL` | Задел для учета партий (`item_lots.id`). Сейчас не заполняется. Внешнего ключа нет |
| `serial_id` | `bigint` | `NULL` | Задел для учета серий (`item_serials.id`). Внешнего ключа нет |
| `quantity` | `integer` | `NULL` | Количество. Для прихода и расхода знак разный |
| `created_by` | `integer` | `NULL` | ID пользователя, выполнившего операцию |

Ограничение `chk_storage_location` требует, чтобы `whs_id` и `zone_id` были заполнены, а также был указан хотя бы один объект: `container_id` или `item_id`.

Остатки и история движений уже разделяются по `lot_id` и `serial_id`. Оба разреза входят в группировки, фильтры точного остатка и курсоры пагинации. Поэтому одну и ту же номенклатуру в одной ячейке можно будет учитывать отдельно по партиям и сериям.

Индексы:

- `idx_storage_balance` — по `zone_id`, `cell_id`, `container_id`, `item_id`, `lot_id`, `serial_id`, включает `quantity`;
- `idx_storage_item` — по `item_id`, `lot_id`, `serial_id`;
- `idx_storage_container` — по `container_id`, `lot_id`, `serial_id`;
- `idx_storage_row_id` — по `row_id`.

## Агенты (`agents`)

Агенты — локальные исполнители: печать, оборудование, датчики и другие внешние устройства. Агенты работают по собственному токену без JWT.

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `bigserial` | — | Первичный ключ |
| `name` | `varchar(100)` | `NULL` | Название агента |
| `type` | `varchar(32)` | `'print'` | Тип агента: `print`, `device`, `sensor`, `executor`, `custom` или свое значение |
| `description` | `text` | `NULL` | Описание агента |
| `is_active` | `boolean` | `true` | Агент активен. Неактивный агент не может авторизоваться |
| `last_seen_at` | `timestamptz` | `NULL` | Время последнего обращения агента |
| `created_by` | `integer` | `NULL` | ID пользователя, создавшего запись |
| `updated_by` | `integer` | `NULL` | ID пользователя, изменившего запись |
| `token` | `text` | `NULL` | Токен доступа агента. Уникальное значение. Показывается один раз при создании и смене токена |
| `created_at` | `timestamptz` | `now()` | Дата создания |
| `updated_at` | `timestamptz` | `now()` | Дата изменения |

Индексы:

- `idx_agents_type` — по `type`;
- `idx_agents_active` — по `is_active`.

## Принтеры (`printers`)

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `serial` | — | Первичный ключ |
| `agent_id` | `text` | — | ID агента печати |
| `cups_name` | `text` | — | Имя принтера в CUPS |
| `display_name` | `text` | — | Отображаемое имя принтера |
| `type` | `varchar(32)` | `'thermal'` | Тип принтера: `thermal` — этикетки, `document` — документы A4 |
| `is_online` | `boolean` | `true` | Принтер на связи |
| `last_seen_at` | `timestamptz` | `now()` | Время последнего ответа агента |
| `created_by` | `integer` | `NULL` | ID пользователя, создавшего запись |
| `updated_by` | `integer` | `NULL` | ID пользователя, изменившего запись |

Пара `agent_id`, `cups_name` должна быть уникальной. Индекс `idx_printers_type` — по `type`.

## Задания печати (`print_jobs`)

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `bigserial` | — | Первичный ключ |
| `printer_id` | `integer` | `NULL` | Ссылка на принтер (`printers.id`) |
| `print_type` | `integer` | `NULL` | Тип задания печати: `1` — стандартная этикетка |
| `payload_type` | `varchar(10)` | `NULL` | Тип данных для печати: `PDF`, `PNG`, `RAW` |
| `payload_data` | `bytea` | `NULL` | Данные для печати |
| `entity_type_id` | `integer` | `NULL` | Тип объекта, если агент формирует этикетку сам |
| `entity_id` | `integer` | `NULL` | ID объекта, если агент формирует этикетку сам |
| `copies` | `integer` | `1` | Количество копий |
| `status` | `integer` | `0` | Статус задания |
| `error_text` | `text` | `NULL` | Текст ошибки |
| `created_at` | `timestamptz` | `now()` | Дата создания |
| `created_by` | `integer` | `NULL` | ID пользователя, создавшего задание |

Индекс `idx_print_jobs_status` — по `printer_id`, `status`, `created_at`.

## Шаблоны печати (`print_templates`)

Каталог текущих шаблонов печати. Истории версий нет: изменение шаблона перезаписывает его. Воспроизводимость уже созданных заданий обеспечивается снимком шаблона внутри задания.

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `serial` | — | Первичный ключ |
| `name` | `text` | — | Название шаблона. Не может быть пустым |
| `print_type` | `varchar(64)` | — | Внутренний тип печати: `cell.label`, `item.label`, `container.label`, `employee.badge`, `document.a4` |
| `body` | `jsonb` | — | JSON-шаблон печати |
| `media_kind` | `varchar(32)` | — | Вид носителя: `label` или `document` |
| `width_mm` | `double precision` | — | Ширина носителя в миллиметрах, больше 0 |
| `height_mm` | `double precision` | — | Высота носителя в миллиметрах, больше 0 |
| `created_at` | `timestamptz` | `now()` | Дата создания |
| `updated_at` | `timestamptz` | `now()` | Дата изменения |
| `created_by` | `integer` | `NULL` | ID пользователя, создавшего шаблон |
| `updated_by` | `integer` | `NULL` | ID пользователя, изменившего шаблон |

Индекс `idx_print_templates_print_type` — по `print_type`.

Миграция `00011_print_templates` один раз создаёт пять системных шаблонов и базовые ключи `print.template.<print_type>` в `workconfig_base`. Существующие значения администратора не перезаписываются; после миграции приложение не восстанавливает удалённые или изменённые шаблоны.

## Пользователи (`users`)

При первом запуске создается пользователь `admin` с паролем `admin`. Имя пользователя зависит от `DEFAULT_LANG`: `Администратор` для `ru` или `Administrator` для `en`.

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `serial` | — | Первичный ключ |
| `login` | `text` | — | Логин. Уникальное значение |
| `name` | `text` | — | Имя пользователя |
| `password_hash` | `text` | `NULL` | Хеш пароля. Может быть `NULL`, если пароль не требуется или используется внешний JWT |
| `external_sub` | `text` | `NULL` | ID пользователя во внешней системе. Уникальное значение |
| `is_active` | `boolean` | `true` | Пользователь активен |
| `must_change_password` | `boolean` | `false` | Рекомендуется попросить пользователя сменить пароль при входе |
| `created_at` | `timestamptz` | `now()` | Дата создания |
| `updated_at` | `timestamptz` | `now()` | Дата изменения |
| `created_by` | `integer` | `NULL` | ID пользователя, создавшего запись |
| `updated_by` | `integer` | `NULL` | ID пользователя, изменившего запись |

## Настройки (`workconfig_base`, `workconfig_presets`, `workconfig_user_sets`)

Настройки хранятся разреженно по слоям `база → пользовательский набор`. Значения — JSONB-объекты: наличие ключа означает переопределение, отсутствие ключа — наследование, явный `null` — отдельное значение (например, «авто» или «отключено»).

Пресет — именованный шаблон значений, который не участвует в наследовании. Его значения можно скопировать в существующий пользовательский набор или создать из пресета новый набор; после копирования набор от пресета не зависит.

### Базовый слой (`workconfig_base`)

Общие настройки системы. Таблица всегда содержит одну строку с `id = 1`.

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `smallint` | `1` | Первичный ключ. Допустимо только значение `1` |
| `values` | `jsonb` | `'{}'` | Разреженные базовые значения |
| `updated_at` | `timestamptz` | `now()` | Дата изменения |

### Пресеты (`workconfig_presets`)

Именованные шаблоны настроек для копирования в пользовательские наборы. У пресета нет родителя, вложенные пресеты не поддерживаются.

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `serial` | — | Первичный ключ |
| `name` | `text` | — | Название пресета. Не может быть пустым |
| `values` | `jsonb` | `'{}'` | Разреженные значения пресета |
| `created_at` | `timestamptz` | `now()` | Дата создания |
| `updated_at` | `timestamptz` | `now()` | Дата изменения |

Ограничение `CHECK (btrim(name) <> '')` не допускает пустое название.

### Пользовательские наборы (`workconfig_user_sets`)

Именованные наборы настроек пользователя, наследующие базовый слой. У пользователя может быть несколько наборов; сейчас обычные операции используют набор с именем `default`.

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `serial` | — | Первичный ключ |
| `user_id` | `integer` | — | Ссылка на пользователя (`users.id`). При удалении пользователя набор удаляется |
| `name` | `text` | `'default'` | Название набора. Не может быть пустым |
| `values` | `jsonb` | `'{}'` | Разреженные значения набора |
| `created_at` | `timestamptz` | `now()` | Дата создания |
| `updated_at` | `timestamptz` | `now()` | Дата изменения |

Ограничение `CHECK (btrim(name) <> '')` не допускает пустое название. Уникальное ограничение `UNIQUE (user_id, name)` не даёт создать два набора с одинаковым именем у одного пользователя.

Миграция `00010_workconfig` создаёт эти таблицы и удаляет прежнюю таблицу `user_settings`; переноса старых данных нет.

В планах — отдельная таблица `settings` для системных настроек, не входящих в `workconfig`. Она пока не создана и не должна пересекаться с ключами `workconfig`.

## Идемпотентность операций (`operations_inbox`)

В этой таблице хранятся ответы на запросы с заголовком `Idempotency-Key`.

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `key` | `text` | — | Ключ идемпотентности. Первичный ключ |
| `response_code` | `integer` | — | Код ответа |
| `response_body` | `jsonb` | `'{}'` | Тело ответа |
| `created_at` | `timestamptz` | `now()` | Дата создания |

Индекс `idx_operations_inbox_created_at` — по `created_at`.

## Справочник стран (`countries`)

Статический справочник стран. Заполняется при первом запуске. Названия хранятся на латинице (английский язык), переводов в базе нет.

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `serial` | — | Первичный ключ |
| `code` | `varchar(2)` | — | Код страны ISO 3166-1 alpha-2. Уникальное значение |
| `name` | `varchar(100)` | — | Название страны на английском языке |

## Партии (`item_lots`)

Минимальный справочник для будущего учета партий. Модель партии еще не зафиксирована, поэтому таблица содержит только обязательные поля. Ссылки из `storage.lot_id` намеренно нет.

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `bigserial` | — | Первичный ключ |
| `name` | `text` | — | Название или номер партии |

## Серии (`item_serials`)

Справочник серийных экземпляров для будущего учета. Внешних ключей нет. Обязательные поля только `id` и `name`.

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `bigserial` | — | Первичный ключ |
| `name` | `text` | — | Название или отображаемое значение серии |
| `item_id` | `bigint` | `NULL` | ID номенклатуры |
| `lot_id` | `bigint` | `NULL` | ID партии (`item_lots.id`) |
| `serial_no` | `text` | `NULL` | Серийный номер |
| `manufactured_at` | `date` | `NULL` | Дата производства |
| `expires_at` | `date` | `NULL` | Срок годности |
| `packaging` | `text` | `NULL` | Упаковка |
| `country_id` | `integer` | `NULL` | ID страны (`countries.id`) |

Индекс `idx_item_serials_item_id` — по `item_id`.

## Транспортные упаковки (`logistic_units`)

Хранит короба и палеты с кодами SSCC.

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `bigserial` | — | Первичный ключ |
| `sscc` | `varchar(32)` | — | Код SSCC или внутренний код места. Уникальное значение |
| `parent_id` | `bigint` | `NULL` | Родительская упаковка (`logistic_units.id`) |
| `location_id` | `bigint` | `NULL` | Текущая ячейка хранения |
| `unit_type` | `varchar(20)` | `'BOX'` | Тип упаковки: `PALLET`, `BOX`, `TOTE` |
| `status` | `varchar(20)` | `'SEALED'` | Статус: `SEALED`, `OPENED`, `SHIPPED` |
| `receipt_id` | `bigint` | `NULL` | Документ приемки |
| `shipment_id` | `bigint` | `NULL` | Документ отгрузки |
| `created_at` | `timestamptz` | `now()` | Дата создания |
| `updated_at` | `timestamptz` | `now()` | Дата изменения |

Индексы:

- `idx_logistic_units_location` — по `location_id`;
- `idx_logistic_units_parent` — по `parent_id`.

## Коды маркировки и серийные коды (`track_codes`)

Хранит коды маркировки и серийные коды. Поле `serial_id` связывает код с серией.

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `bigserial` | — | Первичный ключ |
| `product_id` | `bigint` | — | ID товара |
| `serial_id` | `bigint` | `NULL` | ID серии (`item_serials.id`). Внешнего ключа нет |
| `code_type` | `varchar(20)` | `'GS1_DM'` | Тип кода: `GS1_DM`, `SERIAL`, `IMEI` |
| `unique_key` | `varchar(128)` | — | Нормализованный уникальный ключ кода. Уникальное значение |
| `raw_code` | `text` | — | Полная строка кода |
| `gtin` | `varchar(14)` | `NULL` | GTIN из AI (01) |
| `serial_number` | `varchar(64)` | `NULL` | Серийный номер из AI (21) |
| `batch_lot` | `varchar(32)` | `NULL` | Номер партии из AI (10) |
| `expiry_date` | `date` | `NULL` | Срок годности из AI (17) |
| `logistic_unit_id` | `bigint` | `NULL` | Упаковка (`logistic_units.id`) |
| `location_id` | `bigint` | `NULL` | Ячейка хранения |
| `status` | `varchar(20)` | `'IN_STOCK'` | Статус кода |
| `receipt_id` | `bigint` | `NULL` | Документ приемки |
| `shipment_id` | `bigint` | `NULL` | Документ отгрузки |
| `created_at` | `timestamptz` | `now()` | Дата создания |
| `updated_at` | `timestamptz` | `now()` | Дата изменения |

Индексы:

- `idx_track_codes_product_status` — по `product_id`, `status`;
- `idx_track_codes_shipment` — по `shipment_id`;
- `idx_track_codes_receipt` — по `receipt_id`;
- `idx_track_codes_logistic_unit` — по `logistic_unit_id`;
- `idx_track_codes_gtin` — по `gtin`;
- `idx_track_codes_serial_id` — по `serial_id`.

## События кодов маркировки (`track_code_events`)

Хранит аудит движения экземпляров.

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `bigserial` | — | Первичный ключ |
| `track_code_id` | `bigint` | — | Ссылка на код (`track_codes.id`). При удалении кода события удаляются |
| `event_type` | `varchar(30)` | — | Тип события |
| `old_status` | `varchar(20)` | `NULL` | Старый статус |
| `new_status` | `varchar(20)` | — | Новый статус |
| `doc_type` | `varchar(30)` | `NULL` | Тип документа |
| `doc_id` | `bigint` | `NULL` | ID документа |
| `location_id` | `bigint` | `NULL` | Ячейка хранения |
| `user_id` | `bigint` | `NULL` | ID пользователя |
| `created_at` | `timestamptz` | `now()` | Дата события |

Индексы:

- `idx_track_code_events_code_id` — по `track_code_id`;
- `idx_track_code_events_doc` — по `doc_type`, `doc_id`.
