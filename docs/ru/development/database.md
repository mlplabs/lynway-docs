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
| `quantity` | `integer` | `NULL` | Количество. Для прихода и расхода знак разный |
| `created_by` | `integer` | `NULL` | ID пользователя, выполнившего операцию |

Ограничение `chk_storage_location` требует, чтобы `whs_id` и `zone_id` были заполнены, а также был указан хотя бы один объект: `container_id` или `item_id`.

Индексы:

- `idx_storage_balance` — по `zone_id`, `cell_id`, `container_id`, `item_id`;
- `idx_storage_item` — по `item_id`;
- `idx_storage_container` — по `container_id`;
- `idx_storage_row_id` — по `row_id`.

## Агенты печати (`agents`)

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `bigserial` | — | Первичный ключ |
| `name` | `varchar(100)` | `NULL` | Название агента |
| `created_by` | `integer` | `NULL` | ID пользователя, создавшего запись |
| `updated_by` | `integer` | `NULL` | ID пользователя, изменившего запись |
| `token` | `text` | `NULL` | Токен доступа агента. Уникальное значение |

## Принтеры (`printers`)

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `serial` | — | Первичный ключ |
| `agent_id` | `text` | — | ID агента печати |
| `cups_name` | `text` | — | Имя принтера в CUPS |
| `display_name` | `text` | — | Отображаемое имя принтера |
| `is_online` | `boolean` | `true` | Принтер на связи |
| `last_seen_at` | `timestamptz` | `now()` | Время последнего ответа агента |
| `created_by` | `integer` | `NULL` | ID пользователя, создавшего запись |
| `updated_by` | `integer` | `NULL` | ID пользователя, изменившего запись |

Пара `agent_id`, `cups_name` должна быть уникальной.

## Задания печати (`print_jobs`)

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `id` | `bigserial` | — | Первичный ключ |
| `printer_id` | `integer` | `NULL` | Ссылка на принтер (`printers.id`) |
| `print_type` | `integer` | `NULL` | Тип печати: `1` — A4, `2` — термопринтер |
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
| `created_at` | `timestamptz` | `now()` | Дата создания |
| `updated_at` | `timestamptz` | `now()` | Дата изменения |
| `created_by` | `integer` | `NULL` | ID пользователя, создавшего запись |
| `updated_by` | `integer` | `NULL` | ID пользователя, изменившего запись |

## Идемпотентность операций (`operations_inbox`)

В этой таблице хранятся ответы на запросы с заголовком `Idempotency-Key`.

| Поле | Тип | По умолчанию | Описание |
|---|---|---|---|
| `key` | `text` | — | Ключ идемпотентности. Первичный ключ |
| `response_code` | `integer` | — | Код ответа |
| `response_body` | `jsonb` | `'{}'` | Тело ответа |
| `created_at` | `timestamptz` | `now()` | Дата создания |

Индекс `idx_operations_inbox_created_at` — по `created_at`.
