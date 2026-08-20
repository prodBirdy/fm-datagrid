# FM Widgets

Paid FileMaker ERP component library. You already have these files after purchase.

This repository is private product source, not a public distribution channel. Do not treat a git clone as how customers get the widgets.

The library is web-viewer UI: Vite + Tailwind + [shadcn/ui](https://ui.shadcn.com). Point a web viewer on a layout you already have at one built HTML file. It is not a new FileMaker / ERP solution.

**This release is the JavaScript add-on.** An unlocked demo `.fmp12` is a later optional import (needs FileMaker Pro on Mac or Windows). First run is copy-paste into *your* file.

## Widgets

One `dist/index.html`. Choose the widget with `?widget=`.

| Widget | URL | What it does | Script payload |
| --- | --- | --- | --- |
| **grid** (default) | `index.html` or `?widget=grid` | Sortable/filterable table, click a row | `{ action: "select", widget: "grid", row }` |
| **form** | `?widget=form` | Schema-driven record editor, submit | `{ action: "submit", widget: "form", record }` |
| **picker** | `?widget=picker` | Searchable list, pick one (or few) | `{ action: "select", widget: "picker", ids, rows }` |
| **kanban** | `?widget=kanban` | Columns + cards, drag or click-move | `{ action: "move", widget: "kanban", id, from, to }` |
| **date-range** | `?widget=date-range` | From / to + Apply | `{ action: "apply", widget: "date-range", start, end }` |

## First run (your existing file)

Same three steps for every widget. No new tables, no new file, no solution import.

1. **Web Viewer** on a layout you already use. Point it at `dist/index.html` plus `?widget=…`. Object name: `FMWidget`. Check **Allow JavaScript to perform FileMaker scripts**.
2. **Load script** — map your fields, build JSON, `Perform JavaScript in Web Viewer` → `FMWidget.setData`.
3. **Callback script** (optional) — reads `Get(ScriptParameter)` and finds / sets fields.

Copy-paste steps and field-map examples: [`filemaker/DROP-IN.md`](filemaker/DROP-IN.md) (one short section per widget).

## Preview (Node 20+)

Not required to drop the built HTML into FileMaker.

```bash
npm install
npm run dev
```

Browser demo seeds sample data for each widget. A tab bar switches Grid / Form / Picker / Kanban / Dates. Or open:

- http://localhost:5173/
- http://localhost:5173/?widget=form
- http://localhost:5173/?widget=picker
- http://localhost:5173/?widget=kanban
- http://localhost:5173/?widget=date-range

```bash
npm run build
```

Writes a single-file `dist/index.html` (`base: './'`). Host that file or open it locally. The same `?widget=` query works on the built file.

## FileMaker bridge

Shared object: `window.FMWidget` (widget id is `FMWidget.widget`).

| Direction | API |
| --- | --- |
| JS → FM | `FileMaker.PerformScript` / `PerformScriptWithOption` (feature-detect; no-op when missing) |
| FM → JS | `FMWidget.setData(json)`, `getSelection()`, `clear()`, `configure({ scriptName, widget })` |

Aliases: `FMWidget_setData` / `FMWidget_getSelection` / `FMWidget_clear`.  
`window.FMGrid` and `FMGrid_*` still point at the same API.

Default callback script names: `FMGrid_OnSelect`, `FMForm_OnSubmit`, `FMPicker_OnSelect`, `FMKanban_OnMove`, `FMDateRange_OnApply`. Override with `?script=` or JSON `scriptName`.

No payments, license keys, catalog site, cell-level grid editing, or analytics.
