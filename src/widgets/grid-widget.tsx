import { useState } from "react"

import { DataGrid } from "@/components/data-grid"
import { Input } from "@/components/ui/input"
import { notifyHost, setSelection } from "@/lib/filemaker"
import type { GridPayload, GridRow } from "@/lib/types"

export function GridWidget({ data }: { data: GridPayload }) {
  const [filter, setFilter] = useState("")
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const rowCount = data.rows.length

  function onSelect(row: GridRow): void {
    setSelectedId(row.id)
    setSelection(row)
    notifyHost("select", { row })
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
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
        <DataGrid
          columns={data.columns}
          rows={data.rows}
          selectedId={selectedId}
          globalFilter={filter}
          onSelect={onSelect}
        />
      </div>
    </div>
  )
}
