# Drop a widget into your FileMaker file

You already have a FileMaker file. Add a web viewer and one or two scripts to a layout you already use. Do not create a new solution and do not import a whole file.

An unlocked add-on `.fmp12` is a later optional import. It is not this first run.

All widgets share one built file: `dist/index.html`. Pick the widget with `?widget=`.

| Widget | Web address suffix |
| --- | --- |
| Data grid | `index.html` or `?widget=grid` |
| Form | `?widget=form` |
| Record picker | `?widget=picker` |
| Kanban | `?widget=kanban` |
| Date range | `?widget=date-range` |

`?theme=dark` or `?theme=light` overrides OS light/dark. `?empty=1` skips browser demo data. `?script=YourScript` overrides the callback script name.

---

## Shared: Web Viewer

Do this once per layout object (one viewer per widget instance).

1. Insert a **Web Viewer**. Size it to the area the widget should fill.
2. Inspector → Position → **Name**: `FMWidget`
3. Web Viewer setup:
   - **Allow interaction with web viewer content**: on
   - **Allow JavaScript to perform FileMaker scripts**: on  
     (required. If this is off, clicks do nothing in FileMaker.)
   - Hide the status / control bar if your version shows one
4. Web address — hosted file (usual):

```
https://your-host.example/fm-widgets/index.html?widget=grid
```

Local file after you copy `dist/index.html` into Documents:

```
Get ( DocumentsPath ) & "fm-widgets/index.html?widget=grid"
```

(Change `widget=` for form / picker / kanban / date-range.)

The production build is one HTML file. Vite uses `base: './'`. It works from a static host, a local file, or a web-viewer URL.

WebDirect: same origin as the FileMaker page, or a `data:text/html,` document. Cross-origin hosted pages cannot call FileMaker scripts from WebDirect.

**Perform JavaScript in Web Viewer** — Object Name `FMWidget`:

| Function Name | Parameter | Effect |
| --- | --- | --- |
| `FMWidget.setData` | JSON text | Load widget data |
| `FMWidget.getSelection` | — | JS-only (FileMaker ignores return values; use the callback script) |
| `FMWidget.clear` | — | Empty the widget |

If a dotted Function Name is rejected, use `FMWidget_setData` / `FMWidget_clear`.  
`FMGrid.setData` / `FMGrid_setData` are aliases for the same functions.

JS → FileMaker (feature-detect; no-op in the browser):

```javascript
FileMaker.PerformScript("FMGrid_OnSelect", parameter)
FileMaker.PerformScriptWithOption("FMGrid_OnSelect", parameter, "0")
```

`option`: `0` Continue, `1` Halt, `2` Exit, `3` Resume, `4` Pause, `5` Suspend and Resume.

---

## Data grid

Sort headers, one text filter, click a row.

### 1. Web Viewer

`?widget=grid` (or omit `widget`). Object name `FMWidget`. Allow JavaScript to perform FileMaker scripts.

### 2. Field map + Load (`FMGrid_Load`)

| Column id | FileMaker field |
| --- | --- |
| `id` | `Customers::CustomerID` |
| `name` | `Customers::CompanyName` |
| `status` | `Customers::Status` |
| `city` | `Customers::City` |

```
Set Variable [ $field.id ; Value: "Customers::CustomerID" ]
Set Variable [ $field.name ; Value: "Customers::CompanyName" ]
Set Variable [ $field.status ; Value: "Customers::Status" ]
Set Variable [ $field.city ; Value: "Customers::City" ]

Set Variable [ $json ; Value:
JSONSetElement ( "{}" ;
  [ "widget" ; "grid" ; JSONString ] ;
  [ "columns[0].id" ; "name" ; JSONString ] ;
  [ "columns[0].label" ; "Name" ; JSONString ] ;
  [ "columns[1].id" ; "status" ; JSONString ] ;
  [ "columns[1].label" ; "Status" ; JSONString ] ;
  [ "columns[2].id" ; "city" ; JSONString ] ;
  [ "columns[2].label" ; "City" ; JSONString ]
) ]

Set Variable [ $i ; Value: 0 ]
Go to Record/Request/Page [ First ]
Loop
  Set Variable [ $json ; Value:
JSONSetElement ( $json ;
  [ "rows[" & $i & "].id" ; GetField ( $field.id ) ; JSONString ] ;
  [ "rows[" & $i & "].name" ; GetField ( $field.name ) ; JSONString ] ;
  [ "rows[" & $i & "].status" ; GetField ( $field.status ) ; JSONString ] ;
  [ "rows[" & $i & "].city" ; GetField ( $field.city ) ; JSONString ]
) ]
  Set Variable [ $i ; Value: $i + 1 ]
  Go to Record/Request/Page [ Next ; Exit after last: On ]
End Loop

Pause/Resume Script [ Duration (seconds): .25 ]
Perform JavaScript in Web Viewer [ Object Name: "FMWidget" ;
  Function Name: "FMWidget.setData" ; Parameters: $json ]
```

OnLayoutEnter or a Refresh button → `FMGrid_Load`.

Related records: **Go to Related Record** [ Show only related ] then the same loop.

### 3. Select (`FMGrid_OnSelect`)

```json
{ "action": "select", "widget": "grid", "row": { "id": "1", "name": "Acme" } }
```

```
Set Variable [ $param ; Value: Get ( ScriptParameter ) ]
Set Variable [ $id ; Value: JSONGetElement ( $param ; "row.id" ) ]
Enter Find Mode [ Pause: Off ]
Set Field By Name [ "Customers::CustomerID" ; $id ]
Perform Find []
```

Or: `Set Field [ Customers::SelectedID ; JSONGetElement ( $param ; "row.id" ) ]`.

---

## Form / record editor

Schema-driven fields. Load one record. Submit sends the record JSON.

### 1. Web Viewer

`?widget=form`. Object name `FMWidget`. Allow JavaScript to perform FileMaker scripts.

### 2. Field map + Load (`FMForm_Load`) — current record

| Field id | FileMaker field |
| --- | --- |
| `id` | `Customers::CustomerID` |
| `name` | `Customers::CompanyName` |
| `status` | `Customers::Status` |
| `city` | `Customers::City` |
| `notes` | `Customers::Notes` |

```
Set Variable [ $json ; Value:
JSONSetElement ( "{}" ;
  [ "widget" ; "form" ; JSONString ] ;
  [ "fields[0].id" ; "name" ; JSONString ] ;
  [ "fields[0].label" ; "Name" ; JSONString ] ;
  [ "fields[0].type" ; "text" ; JSONString ] ;
  [ "fields[1].id" ; "status" ; JSONString ] ;
  [ "fields[1].label" ; "Status" ; JSONString ] ;
  [ "fields[1].type" ; "select" ; JSONString ] ;
  [ "fields[1].options[0]" ; "Open" ; JSONString ] ;
  [ "fields[1].options[1]" ; "Pending" ; JSONString ] ;
  [ "fields[1].options[2]" ; "Closed" ; JSONString ] ;
  [ "fields[2].id" ; "city" ; JSONString ] ;
  [ "fields[2].label" ; "City" ; JSONString ] ;
  [ "fields[2].type" ; "text" ; JSONString ] ;
  [ "fields[3].id" ; "notes" ; JSONString ] ;
  [ "fields[3].label" ; "Notes" ; JSONString ] ;
  [ "fields[3].type" ; "textarea" ; JSONString ] ;
  [ "record.id" ; Customers::CustomerID ; JSONString ] ;
  [ "record.name" ; Customers::CompanyName ; JSONString ] ;
  [ "record.status" ; Customers::Status ; JSONString ] ;
  [ "record.city" ; Customers::City ; JSONString ] ;
  [ "record.notes" ; Customers::Notes ; JSONString ]
) ]

Pause/Resume Script [ Duration (seconds): .25 ]
Perform JavaScript in Web Viewer [ Object Name: "FMWidget" ;
  Function Name: "FMWidget.setData" ; Parameters: $json ]
```

OnRecordLoad → `FMForm_Load`.

### 3. Submit (`FMForm_OnSubmit`)

```json
{ "action": "submit", "widget": "form", "record": { "id": "1", "name": "Acme", "status": "Open" } }
```

```
Set Variable [ $param ; Value: Get ( ScriptParameter ) ]
Set Field [ Customers::CompanyName ; JSONGetElement ( $param ; "record.name" ) ]
Set Field [ Customers::Status ; JSONGetElement ( $param ; "record.status" ) ]
Set Field [ Customers::City ; JSONGetElement ( $param ; "record.city" ) ]
Set Field [ Customers::Notes ; JSONGetElement ( $param ; "record.notes" ) ]
```

---

## Record picker

Searchable list. Click one row to pick. Set `"multiple": true` to toggle several rows, then **Use N**.

### 1. Web Viewer

`?widget=picker`. Object name `FMWidget`. Allow JavaScript to perform FileMaker scripts.

### 2. Field map + Load (`FMPicker_Load`)

Same map as the grid (`name` → `Customers::CompanyName`). Found-set loop:

```
Set Variable [ $json ; Value:
JSONSetElement ( "{}" ;
  [ "widget" ; "picker" ; JSONString ] ;
  [ "multiple" ; False ; JSONBoolean ] ;
  [ "columns[0].id" ; "name" ; JSONString ] ;
  [ "columns[0].label" ; "Name" ; JSONString ] ;
  [ "columns[1].id" ; "city" ; JSONString ] ;
  [ "columns[1].label" ; "City" ; JSONString ]
) ]
# …same found-set Loop as the grid, writing rows[i].id / .name / .city
Pause/Resume Script [ Duration (seconds): .25 ]
Perform JavaScript in Web Viewer [ Object Name: "FMWidget" ;
  Function Name: "FMWidget.setData" ; Parameters: $json ]
```

### 3. Select (`FMPicker_OnSelect`)

```json
{ "action": "select", "widget": "picker", "ids": ["1"], "rows": [{ "id": "1", "name": "Acme" }] }
```

```
Set Variable [ $param ; Value: Get ( ScriptParameter ) ]
Set Variable [ $id ; Value: JSONGetElement ( $param ; "ids[0]" ) ]
Set Field [ Invoices::CustomerID ; $id ]
```

---

## Kanban

Columns + cards. Drag a card, or click a card then click another column. No backend — FileMaker owns the write.

### 1. Web Viewer

`?widget=kanban`. Object name `FMWidget`. Allow JavaScript to perform FileMaker scripts.

### 2. Field map + Load (`FMKanban_Load`)

| Card key | FileMaker field |
| --- | --- |
| `id` | `Tasks::TaskID` |
| `title` | `Tasks::Title` |
| `column` | `Tasks::Status` (`todo` / `doing` / `done`) |
| `subtitle` | `Tasks::Owner` |

```
Set Variable [ $json ; Value:
JSONSetElement ( "{}" ;
  [ "widget" ; "kanban" ; JSONString ] ;
  [ "columns[0].id" ; "todo" ; JSONString ] ;
  [ "columns[0].label" ; "To do" ; JSONString ] ;
  [ "columns[1].id" ; "doing" ; JSONString ] ;
  [ "columns[1].label" ; "Doing" ; JSONString ] ;
  [ "columns[2].id" ; "done" ; JSONString ] ;
  [ "columns[2].label" ; "Done" ; JSONString ]
) ]

Set Variable [ $i ; Value: 0 ]
Go to Record/Request/Page [ First ]
Loop
  Set Variable [ $json ; Value:
JSONSetElement ( $json ;
  [ "cards[" & $i & "].id" ; Tasks::TaskID ; JSONString ] ;
  [ "cards[" & $i & "].title" ; Tasks::Title ; JSONString ] ;
  [ "cards[" & $i & "].column" ; Tasks::Status ; JSONString ] ;
  [ "cards[" & $i & "].subtitle" ; Tasks::Owner ; JSONString ]
) ]
  Set Variable [ $i ; Value: $i + 1 ]
  Go to Record/Request/Page [ Next ; Exit after last: On ]
End Loop

Pause/Resume Script [ Duration (seconds): .25 ]
Perform JavaScript in Web Viewer [ Object Name: "FMWidget" ;
  Function Name: "FMWidget.setData" ; Parameters: $json ]
```

Map `Tasks::Status` values to the column ids (`todo` / `doing` / `done`), or change the column ids to match your value list.

### 3. Move (`FMKanban_OnMove`)

```json
{ "action": "move", "widget": "kanban", "id": "1", "from": "todo", "to": "doing" }
```

```
Set Variable [ $param ; Value: Get ( ScriptParameter ) ]
Set Variable [ $id ; Value: JSONGetElement ( $param ; "id" ) ]
Set Variable [ $to ; Value: JSONGetElement ( $param ; "to" ) ]
Enter Find Mode [ Pause: Off ]
Set Field By Name [ "Tasks::TaskID" ; $id ]
Perform Find []
Set Field [ Tasks::Status ; $to ]
```

---

## Date range

From / to, then Apply.

### 1. Web Viewer

`?widget=date-range`. Object name `FMWidget`. Allow JavaScript to perform FileMaker scripts.

### 2. Field map + Load (`FMDateRange_Load`)

| JSON key | FileMaker field |
| --- | --- |
| `start` | `Globals::DateStart` |
| `end` | `Globals::DateEnd` |

```
Set Variable [ $json ; Value:
JSONSetElement ( "{}" ;
  [ "widget" ; "date-range" ; JSONString ] ;
  [ "start" ; Globals::DateStart ; JSONString ] ;
  [ "end" ; Globals::DateEnd ; JSONString ]
) ]
Pause/Resume Script [ Duration (seconds): .25 ]
Perform JavaScript in Web Viewer [ Object Name: "FMWidget" ;
  Function Name: "FMWidget.setData" ; Parameters: $json ]
```

Aliases `from` / `to` are also accepted.

### 3. Apply (`FMDateRange_OnApply`)

```json
{ "action": "apply", "widget": "date-range", "start": "2026-08-01", "end": "2026-08-31" }
```

```
Set Variable [ $param ; Value: Get ( ScriptParameter ) ]
Set Field [ Globals::DateStart ; JSONGetElement ( $param ; "start" ) ]
Set Field [ Globals::DateEnd ; JSONGetElement ( $param ; "end" ) ]
# then constrain the found set, e.g. Enter Find Mode + those dates
```

---

## JSON samples

- Grid: `filemaker/sample-data.json`
- Form / picker / kanban / date-range: `filemaker/samples/`
