# Drop the grid into your FileMaker file

You already have a FileMaker file. Add a web viewer and two scripts to a layout you already use. Do not create a new solution and do not import a whole file.

An unlocked add-on `.fmp12` is a later optional import. It is not this first run.

## 1. Web Viewer

On the layout that already shows the records you want in the grid:

1. Insert a **Web Viewer**. Size it to fill the area the grid should occupy.
2. Inspector → Position → **Name**: `FMGrid`
3. Web Viewer setup:
   - **Allow interaction with web viewer content**: on
   - **Allow JavaScript to perform FileMaker scripts**: on  
     (required. If this is off, row clicks do nothing in FileMaker.)
   - Hide the status / control bar if your version shows one
4. Web address — pick one:

**Hosted file (usual):**

```
https://your-host.example/fm-datagrid/index.html
```

**Same file, optional query:**

```
https://your-host.example/fm-datagrid/index.html?script=FMGrid_OnSelect
```

`?theme=dark` or `?theme=light` overrides OS light/dark. `?empty=1` skips browser demo data (FileMaker already starts empty and waits for `setData`).

**Local file after you copy `dist/index.html` into Documents:**

```
Get ( DocumentsPath ) & "fm-datagrid/index.html"
```

The production build is one HTML file (`dist/index.html`). It works from a static host, a local file, or a web-viewer URL. `vite` is configured with `base: './'`.

WebDirect: same origin as the FileMaker page, or a `data:text/html,` document. Cross-origin hosted pages cannot call FileMaker scripts from WebDirect.

## 2. Field map

Edit this map to match **your** table. Column `id` is what the JSON uses. The field is what FileMaker reads.

| Column id | FileMaker field |
| --- | --- |
| `id` | `Customers::CustomerID` |
| `name` | `Customers::CompanyName` |
| `status` | `Customers::Status` |
| `city` | `Customers::City` |

Those four lines are the whole config. Change the table/field names. Do not rebuild tables.

The Load script below stores the map as variables and uses `GetField` so you only edit the map once.

## 3. Script: `FMGrid_Load`

Create a script named `FMGrid_Load`. Recreate these steps.

This builds JSON from the **current found set**, then pushes it into the web viewer.

```
# --- field map (edit these) ---
Set Variable [ $field.id ; Value: "Customers::CustomerID" ]
Set Variable [ $field.name ; Value: "Customers::CompanyName" ]
Set Variable [ $field.status ; Value: "Customers::Status" ]
Set Variable [ $field.city ; Value: "Customers::City" ]

# --- column headers ---
Set Variable [ $json ; Value:
JSONSetElement ( "{}" ;
  [ "columns[0].id" ; "name" ; JSONString ] ;
  [ "columns[0].label" ; "Name" ; JSONString ] ;
  [ "columns[1].id" ; "status" ; JSONString ] ;
  [ "columns[1].label" ; "Status" ; JSONString ] ;
  [ "columns[2].id" ; "city" ; JSONString ] ;
  [ "columns[2].label" ; "City" ; JSONString ]
) ]

# --- rows from the found set ---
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

# Let the web viewer finish loading on first paint.
Pause/Resume Script [ Duration (seconds): .25 ]

Perform JavaScript in Web Viewer [ Object Name: "FMGrid" ;
  Function Name: "FMGrid.setData" ;
  Parameters: $json ]
```

If **Perform JavaScript in Web Viewer** rejects a dotted Function Name, use `FMGrid_setData` (same parameter). Both names are installed on `window`.

Related records: run **Go to Related Record** [ Show only related records ] first, then the same loop. You are still mapping fields, not importing a file.

### ExecuteSQL alternative

Use this when you would rather query than loop the found set. `ExecuteSQL` does not use the found set unless you filter in SQL.

```
Set Variable [ $sql ; Value:
ExecuteSQL (
  "SELECT CustomerID, CompanyName, Status, City FROM Customers" ;
  "" ; ""
) ]
```

Then split `$sql` into rows (`¶`) and columns (`	`) and `JSONSetElement` each cell the same way as the loop. The found-set loop above is the shorter first run.

### Wire it up

- Layout trigger **OnLayoutEnter** → `FMGrid_Load`
- Optional button on the same layout → `FMGrid_Load` (refresh after a find)

## 4. Script: `FMGrid_OnSelect` (optional)

The widget calls this when the user clicks a row, if **Allow JavaScript to perform FileMaker scripts** is on.

Parameter shape:

```json
{
  "action": "select",
  "row": {
    "id": "1",
    "name": "Acme",
    "status": "Open",
    "city": "Berlin"
  }
}
```

```
Set Variable [ $param ; Value: Get ( ScriptParameter ) ]
Set Variable [ $id ; Value: JSONGetElement ( $param ; "row.id" ) ]

# Map: row.id → Customers::CustomerID
Enter Find Mode [ Pause: Off ]
Set Field By Name [ "Customers::CustomerID" ; $id ]
Perform Find []
```

Or set a field on the current record instead of finding:

```
Set Variable [ $param ; Value: Get ( ScriptParameter ) ]
Set Field [ Customers::SelectedID ; JSONGetElement ( $param ; "row.id" ) ]
```

Override the script name from the web viewer URL (`?script=YourScript`) or from JSON:

```
JSONSetElement ( $json ; "scriptName" ; "YourScript" ; JSONString )
```

or from JavaScript: `FMGrid.configure({ scriptName: "YourScript" })`.

## 5. What FileMaker can call

**Perform JavaScript in Web Viewer** — Object Name `FMGrid`:

| Function Name | Parameter | Effect |
| --- | --- | --- |
| `FMGrid.setData` | JSON text | Replace columns and rows |
| `FMGrid.getSelection` | — | Returns the selected row in JS (FileMaker ignores JS return values; use `FMGrid_OnSelect` to get the click) |
| `FMGrid.clear` | — | Empty the grid |

Aliases without dots: `FMGrid_setData`, `FMGrid_getSelection`, `FMGrid_clear`.

Clear:

```
Perform JavaScript in Web Viewer [ Object Name: "FMGrid" ;
  Function Name: "FMGrid.clear" ]
```

## JSON shape

Canonical payload (also in `sample-data.json`):

```json
{
  "columns": [
    { "id": "name", "label": "Name" },
    { "id": "status", "label": "Status" }
  ],
  "rows": [
    { "id": "1", "name": "Acme", "status": "Open" }
  ]
}
```

Close variants the widget also accepts:

- Column as a string (`"name"`) instead of `{ "id", "label" }`
- Missing row `id` (filled with 1-based index)
- Missing `columns` (inferred from row keys except `id`)
- Optional `scriptName` on the same object

## JS → FileMaker

The widget feature-detects `window.FileMaker`. Missing host → no-op (browser demo still works).

```javascript
FileMaker.PerformScript("FMGrid_OnSelect", JSON.stringify({ action: "select", row }))
// or, when you pass an option:
FileMaker.PerformScriptWithOption("FMGrid_OnSelect", parameter, "0")
```

`PerformScriptWithOption` `option` values: `0` Continue, `1` Halt, `2` Exit, `3` Resume, `4` Pause, `5` Suspend and Resume.
