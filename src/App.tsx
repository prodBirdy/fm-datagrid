import { useState, useSyncExternalStore } from "react"

import { DataGrid } from "@/components/data-grid"
import { Input } from "@/components/ui/input"
import { getState, selectRow, subscribe } from "@/lib/filemaker"

export default function App() {
  const state = useSyncExternalStore(subscribe, getState, getState)
  const [filter, setFilter] = useState("")
  const rowCount = state.payload.rows.length

  return (
    <div className="flex h-full w-full flex-col">
      <div className="flex items-center gap-2 border-b px-2 py-1.5">
        <Input
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          placeholder="Filter…"
          aria-label="Filter rows"
        />
        <span className="text-muted-foreground shrink-0 text-xs">
          {rowCount} {rowCount === 1 ? "row" : "rows"}
        </span>
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        {state.error ? (
          <p className="text-destructive p-3 text-sm">{state.error}</p>
        ) : state.waitingForFileMaker && rowCount === 0 ? (
          <p className="text-muted-foreground p-3 text-sm">Waiting for FileMaker data…</p>
        ) : (
          <DataGrid
            columns={state.payload.columns}
            rows={state.payload.rows}
            selectedId={state.selection?.id ?? null}
            globalFilter={filter}
            onSelect={selectRow}
          />
        )}
      </div>
    </div>
  )
}
