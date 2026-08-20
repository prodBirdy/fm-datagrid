# Drop the package into your FileMaker file

You already have a FileMaker file and you are already on a layout. That layout’s table occurrence is the context. Add **one** web viewer and **one** load script. Do not create a new solution, do not import a file, and do not write a different load script per widget.

An unlocked add-on `.fmp12` is a later optional import. It is not this first run.

---

## 1. Web Viewer

On the layout that already shows the records you care about:

1. Insert a **Web Viewer**. Size it to fill the area the widget should occupy.
2. Inspector → Position → **Name**: `FMWidget`
3. Web Viewer setup:
   - **Allow interaction with web viewer content**: on
   - **Allow JavaScript to perform FileMaker scripts**: on  
     (required. If this is off, clicks do nothing in FileMaker.)
   - Hide the status / control bar if your version shows one
4. Web address — the built package (one file, all widgets):

```
https://your-host.example/fm-widgets/index.html
```

or, after copying `dist/index.html` into Documents:

```
Get ( DocumentsPath ) & "fm-widgets/index.html"
```

Do **not** put `?widget=` on the URL. The load script’s declaration chooses the widget.

Optional: `?theme=dark` / `?theme=light`. `?empty=1` if you want to skip browser demo data (FileMaker already waits for `setData`).

Vite build uses `base: './'`. WebDirect: same origin, or a `data:text/html,` document.

---

## 2. Script: `FMWidget_Load`

Create **one** script. The only thing you edit per layout is the declaration (and the primary-key field). Then the same script fills rows, a record, cards, or dates from the **current found set / current record**.

### Declaration

`field` is a field on the **current layout context**. No extra relationships.

```
Set Variable [ $idField ; Value: Get ( LayoutTableName ) & "::CustomerID" ]

Set Variable [ $decl ; Value:
"{
  \"widget\": \"grid\",
  \"fields\": [
    { \"id\": \"name\", \"label\": \"Name\", \"field\": \"Customers::CompanyName\" },
    { \"id\": \"status\", \"label\": \"Status\", \"field\": \"Customers::Status\" },
    { \"id\": \"city\", \"label\": \"City\", \"field\": \"Customers::City\" }
  ]
}"
]
```

Same declaration, other widgets — change `"widget"` and the field list:

| `widget` | Fields you list | What the script fills |
| --- | --- | --- |
| `grid` | columns to show | `rows[]` from the found set |
| `form` | editable fields (`type` optional: `text` / `select` / `textarea` / `date` / `number`) | `record` from the **current** record |
| `picker` | columns to show; add `"multiple": true` to pick several | `rows[]` from the found set |
| `kanban` | `title`, `column` (status), optional `subtitle`; add board `columns` | `cards[]` from the found set |
| `date-range` | `start` and `end` | those two values (no loop) |

Kanban suffix — keep `column` / status values in sync with board columns:

```
{
  "widget": "kanban",
  "columns": [
    { "id": "todo", "label": "To do" },
    { "id": "doing", "label": "Doing" },
    { "id": "done", "label": "Done" }
  ],
  "fields": [
    { "id": "title", "label": "Title", "field": "Tasks::Title" },
    { "id": "column", "label": "Status", "field": "Tasks::Status" },
    { "id": "subtitle", "label": "Owner", "field": "Tasks::Owner" }
  ]
}
```

Date-range suffix:

```
{
  "widget": "date-range",
  "fields": [
    { "id": "start", "label": "From", "field": "Globals::DateStart" },
    { "id": "end", "label": "To", "field": "Globals::DateEnd" }
  ]
}
```

Form `select` options (optional key on that field):

```
{ "id": "status", "label": "Status", "type": "select", "field": "Customers::Status",
  "options": ["Open", "Pending", "Closed"] }
```

### Build JSON and push

```
Set Variable [ $$FMWidget.decl ; Value: $decl ]
Set Variable [ $widget ; Value: JSONGetElement ( $decl ; "widget" ) ]
Set Variable [ $json ; Value: $decl ]
Set Variable [ $fieldCount ; Value: ValueCount ( JSONListKeys ( $decl ; "fields" ) ) ]

If [ $widget = "date-range" ]
  Set Variable [ $n ; Value: 0 ]
  Loop
    Exit Loop If [ $n ≥ $fieldCount ]
    Set Variable [ $id ; Value: JSONGetElement ( $decl ; "fields[" & $n & "].id" ) ]
    Set Variable [ $fm ; Value: JSONGetElement ( $decl ; "fields[" & $n & "].field" ) ]
    Set Variable [ $json ; Value: JSONSetElement ( $json ; $id ; GetField ( $fm ) ; JSONString ) ]
    Set Variable [ $n ; Value: $n + 1 ]
  End Loop

Else If [ $widget = "form" ]
  Set Variable [ $json ; Value: JSONSetElement ( $json ; "record.id" ; GetField ( $idField ) ; JSONString ) ]
  Set Variable [ $n ; Value: 0 ]
  Loop
    Exit Loop If [ $n ≥ $fieldCount ]
    Set Variable [ $id ; Value: JSONGetElement ( $decl ; "fields[" & $n & "].id" ) ]
    Set Variable [ $fm ; Value: JSONGetElement ( $decl ; "fields[" & $n & "].field" ) ]
    Set Variable [ $json ; Value: JSONSetElement ( $json ; "record." & $id ; GetField ( $fm ) ; JSONString ) ]
    Set Variable [ $n ; Value: $n + 1 ]
  End Loop

Else
  # grid, picker, kanban — found set on this layout
  Set Variable [ $i ; Value: 0 ]
  Go to Record/Request/Page [ First ]
  Loop
    Set Variable [ $path ; Value: If ( $widget = "kanban" ; "cards[" & $i & "]" ; "rows[" & $i & "]" ) ]
    Set Variable [ $json ; Value: JSONSetElement ( $json ; $path & ".id" ; GetField ( $idField ) ; JSONString ) ]
    Set Variable [ $n ; Value: 0 ]
    Loop
      Exit Loop If [ $n ≥ $fieldCount ]
      Set Variable [ $id ; Value: JSONGetElement ( $decl ; "fields[" & $n & "].id" ) ]
      Set Variable [ $fm ; Value: JSONGetElement ( $decl ; "fields[" & $n & "].field" ) ]
      Set Variable [ $json ; Value: JSONSetElement ( $json ; $path & "." & $id ; GetField ( $fm ) ; JSONString ) ]
      Set Variable [ $n ; Value: $n + 1 ]
    End Loop
    Set Variable [ $i ; Value: $i + 1 ]
    Go to Record/Request/Page [ Next ; Exit after last: On ]
  End Loop
End If

Pause/Resume Script [ Duration (seconds): .25 ]
Perform JavaScript in Web Viewer [ Object Name: "FMWidget" ;
  Function Name: "FMWidget.setData" ; Parameters: $json ]
```

If a dotted Function Name is rejected, use `FMWidget_setData`.

Wire **OnLayoutEnter** (and OnRecordLoad if the widget is `form`) → `FMWidget_Load`. Optional Refresh button → the same script.

---

## 3. Script: `FMWidget_OnEvent` (optional)

One callback for the whole package. The widget calls `FileMaker.PerformScript ( "FMWidget_OnEvent" ; parameter )`. Switch on `action`.

```
Set Variable [ $p ; Value: Get ( ScriptParameter ) ]
Set Variable [ $action ; Value: JSONGetElement ( $p ; "action" ) ]
Set Variable [ $decl ; Value: $$FMWidget.decl ]
Set Variable [ $idField ; Value: Get ( LayoutTableName ) & "::CustomerID" ]

If [ $action = "select" ]
  # grid: row.id   picker: ids[0]
  Set Variable [ $id ; Value: JSONGetElement ( $p ; "ids[0]" ) ]
  If [ $id = "" ]
    Set Variable [ $id ; Value: JSONGetElement ( $p ; "row.id" ) ]
  End If
  Enter Find Mode [ Pause: Off ]
  Set Field By Name [ $idField ; $id ]
  Perform Find []

Else If [ $action = "submit" ]
  Set Variable [ $n ; Value: 0 ]
  Set Variable [ $fieldCount ; Value: ValueCount ( JSONListKeys ( $decl ; "fields" ) ) ]
  Loop
    Exit Loop If [ $n ≥ $fieldCount ]
    Set Variable [ $id ; Value: JSONGetElement ( $decl ; "fields[" & $n & "].id" ) ]
    Set Variable [ $fm ; Value: JSONGetElement ( $decl ; "fields[" & $n & "].field" ) ]
    Set Field By Name [ $fm ; JSONGetElement ( $p ; "record." & $id ) ]
    Set Variable [ $n ; Value: $n + 1 ]
  End Loop

Else If [ $action = "move" ]
  Set Variable [ $id ; Value: JSONGetElement ( $p ; "id" ) ]
  Set Variable [ $to ; Value: JSONGetElement ( $p ; "to" ) ]
  Enter Find Mode [ Pause: Off ]
  Set Field By Name [ $idField ; $id ]
  Perform Find []
  Set Variable [ $n ; Value: 0 ]
  Set Variable [ $fieldCount ; Value: ValueCount ( JSONListKeys ( $decl ; "fields" ) ) ]
  Loop
    Exit Loop If [ $n ≥ $fieldCount ]
    If [ JSONGetElement ( $decl ; "fields[" & $n & "].id" ) = "column" ]
      Set Field By Name [ JSONGetElement ( $decl ; "fields[" & $n & "].field" ) ; $to ]
    End If
    Set Variable [ $n ; Value: $n + 1 ]
  End Loop

Else If [ $action = "apply" ]
  Set Variable [ $n ; Value: 0 ]
  Set Variable [ $fieldCount ; Value: ValueCount ( JSONListKeys ( $decl ; "fields" ) ) ]
  Loop
    Exit Loop If [ $n ≥ $fieldCount ]
    Set Variable [ $id ; Value: JSONGetElement ( $decl ; "fields[" & $n & "].id" ) ]
    Set Variable [ $fm ; Value: JSONGetElement ( $decl ; "fields[" & $n & "].field" ) ]
    Set Field By Name [ $fm ; JSONGetElement ( $p ; $id ) ]
    Set Variable [ $n ; Value: $n + 1 ]
  End Loop
End If
```

Payload shapes (all include `"widget"`):

```json
{ "action": "select", "widget": "grid", "row": { "id": "1", "name": "Acme" } }
{ "action": "select", "widget": "picker", "ids": ["1"], "rows": [{ "id": "1" }] }
{ "action": "submit", "widget": "form", "record": { "id": "1", "name": "Acme" } }
{ "action": "move", "widget": "kanban", "id": "1", "from": "todo", "to": "doing" }
{ "action": "apply", "widget": "date-range", "start": "2026-08-01", "end": "2026-08-31" }
```

Override the script name only if you must: `?script=YourScript` or JSON `scriptName`.

---

## What FileMaker can call

**Perform JavaScript in Web Viewer** — Object Name `FMWidget`:

| Function Name | Parameter |
| --- | --- |
| `FMWidget.setData` | JSON from `FMWidget_Load` |
| `FMWidget.clear` | — |
| `FMWidget.getSelection` | JS-only (FileMaker ignores the return; use `FMWidget_OnEvent`) |

Aliases: `FMWidget_setData`, `FMWidget_clear`, `FMGrid.setData`.

`PerformScriptWithOption` `option`: `0` Continue, `1` Halt, `2` Exit, `3` Resume, `4` Pause, `5` Suspend and Resume.

---

## Sample files

- Declaration-only: `filemaker/declaration.json`
- After the load script has filled data: `filemaker/sample-data.json` (grid) and `filemaker/samples/`
