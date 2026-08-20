import { useState } from "react"

import { DataGrid } from "@/components/data-grid"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { notifyHost, setSelection } from "@/lib/filemaker"
import type { GridRow, PickerPayload } from "@/lib/types"

export function PickerWidget({ data }: { data: PickerPayload }) {
  const [filter, setFilter] = useState("")
  const [ids, setIds] = useState<string[]>([])

  function toggle(row: GridRow): void {
    if (!data.multiple) {
      setIds([row.id])
      setSelection({ ids: [row.id], rows: [row] })
      notifyHost("select", { ids: [row.id], rows: [row] })
      return
    }
    const next = ids.includes(row.id) ? ids.filter((id) => id !== row.id) : [...ids, row.id]
    setIds(next)
    const rows = data.rows.filter((item) => next.includes(item.id))
    setSelection({ ids: next, rows })
  }

  function apply(): void {
    const rows = data.rows.filter((item) => ids.includes(item.id))
    setSelection({ ids, rows })
    notifyHost("select", { ids, rows })
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-2 border-b px-2 py-1.5">
        <Input
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          placeholder="Search…"
          aria-label="Search records"
        />
        {data.multiple ? (
          <Button type="button" size="sm" onClick={apply} disabled={ids.length === 0}>
            Use {ids.length || ""}
          </Button>
        ) : null}
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        <DataGrid
          columns={data.columns}
          rows={data.rows}
          selectedIds={ids}
          globalFilter={filter}
          onSelect={toggle}
        />
      </div>
    </div>
  )
}
