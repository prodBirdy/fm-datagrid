# FM Widgets

One paid FileMaker package: all widgets, one install. You already have these files after purchase.

This repository is private product source, not a public dump. Customers get the files after purchase — a git clone is not the distribution path.

The package is web-viewer UI (Vite + Tailwind + [shadcn/ui](https://ui.shadcn.com)) for a layout you already have. It is not a new FileMaker / ERP solution and not five separate SKUs.

**This release is the JavaScript add-on.** An unlocked demo `.fmp12` is a later optional import (needs FileMaker Pro on Mac or Windows). First run is copy-paste into *your* file.

## First run (your existing layout)

You are already on a layout. That layout’s table occurrence is the context. No extra relationships.

1. **One Web Viewer** — name `FMWidget`. Point it at `dist/index.html`. Check **Allow JavaScript to perform FileMaker scripts**.
2. **One script** `FMWidget_Load` — declare `widget` + field names on that context, loop the found set / current record with `GetField`, then `FMWidget.setData`.
3. **Optional one callback** `FMWidget_OnEvent` — switch on `action` (`select` / `submit` / `move` / `apply`). Not one script per widget.

Declaration (edit `widget` and the field list):

```json
{
  "widget": "grid",
  "fields": [
    { "id": "name", "label": "Name", "field": "Customers::CompanyName" },
    { "id": "status", "label": "Status", "field": "Customers::Status" }
  ]
}
```

Change `"widget"` to `form` | `picker` | `kanban` | `date-range`. Same script. Copy-paste steps: [`filemaker/DROP-IN.md`](filemaker/DROP-IN.md).

## What’s in the package

| Widget | What it does | `action` in `FMWidget_OnEvent` |
| --- | --- | --- |
| **grid** | Sort / filter table, click a row | `select` + `row` |
| **form** | Schema-driven record editor, submit | `submit` + `record` |
| **picker** | Searchable list, pick one (or few) | `select` + `ids` / `rows` |
| **kanban** | Columns + cards, drag or click-move | `move` + `id`, `from`, `to` |
| **date-range** | From / to + Apply | `apply` + `start`, `end` |

The load script’s `"widget"` value picks which UI `setData` shows. You do not install five products.

## Preview (Node 20+)

Not required to drop the built HTML into FileMaker.

```bash
npm install
npm run dev
```

Browser demo seeds sample data. A tab bar switches widgets (or `?widget=form` / `picker` / `kanban` / `date-range`).

```bash
npm run build
```

Writes a single-file `dist/index.html` (`base: './'`). Host that file or open it locally.

## FileMaker bridge

`window.FMWidget` — `setData(json)`, `getSelection()`, `clear()`, `configure({ scriptName, widget })`, plus `FMWidget.widget`.

JS → FM: `FileMaker.PerformScript("FMWidget_OnEvent", parameter)` (feature-detect; no-op outside FileMaker).  
Aliases: `FMWidget_setData` / `FMGrid_*`.

No payments, license keys, catalog site, or analytics.
