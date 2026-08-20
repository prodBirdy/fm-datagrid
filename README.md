# FM Data Grid

Paid FileMaker widget. You already have these files after purchase.

This repository is private product source, not a public distribution channel. Do not treat a git clone as how customers get the grid.

The widget is a web-viewer data grid: Vite + Tailwind + [shadcn/ui](https://ui.shadcn.com) table (TanStack Table). Put it on a layout you already have. It does not ship a new FileMaker solution.

**This release is the JavaScript add-on.** An unlocked demo `.fmp12` is a later optional import, and it needs FileMaker Pro on a Mac or Windows machine. First run is copy-paste into *your* file.

## First run (your existing file)

Three things. No new tables, no new file, no solution import.

1. **Web Viewer** on a layout you already use. Point it at the built widget (`dist/index.html` on a host you control, or a local file URL). Object name: `FMGrid`. Check **Allow JavaScript to perform FileMaker scripts**.
2. **Load script** — build JSON from the current found set (or related records) using the field map below, then  
   `Perform JavaScript in Web Viewer` → `FMGrid.setData`.
3. **Field map + Select** — map column ids to your fields (`name` → `Customers::CompanyName`). Optional script `FMGrid_OnSelect` reads `Get(ScriptParameter)` and goes to that record.

Copy-paste script steps, calcs, and the field-map example: [`filemaker/DROP-IN.md`](filemaker/DROP-IN.md).

Sample payload: [`filemaker/sample-data.json`](filemaker/sample-data.json).

## Preview the widget

Buyers who want to change the grid need Node 20+. This is not required to drop the built HTML into FileMaker.

```bash
npm install
npm run dev
```

Browser demo seeds 12 sample rows (sort, filter, row click). FileMaker is not required.

```bash
npm run build
```

Writes a single-file `dist/index.html` (relative asset URLs, `base: './'`). Host that file, or open it locally.

## What the grid does

- Renders `{ columns, rows }` JSON
- Column-header sort
- One text filter across visible cells
- Row click: if `window.FileMaker` exists, calls  
  `FileMaker.PerformScript("FMGrid_OnSelect", '{"action":"select","row":{...}}')`  
  Script name is overridable (`?script=` or `FMGrid.configure`)
- FileMaker → JS: `window.FMGrid.setData`, `getSelection`, `clear`
- Outside FileMaker: demo data so the built HTML still shows a grid

No cell editing, paging, licensing UI, payments, or analytics.

## FileMaker bridge

| Direction | API |
| --- | --- |
| JS → FM | `FileMaker.PerformScript` / `PerformScriptWithOption` (feature-detect; no-op when missing) |
| FM → JS | `window.FMGrid.setData(json)`, `getSelection()`, `clear()` via **Perform JavaScript in Web Viewer** |

Web Viewer Function Name: `FMGrid.setData` (alias `FMGrid_setData` if a dotted name is rejected).
