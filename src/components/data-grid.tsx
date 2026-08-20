import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table"
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react"
import { useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { displayCell } from "@/lib/parse-data"
import type { GridColumn, GridRow } from "@/lib/types"

type DataGridProps = {
  columns: GridColumn[]
  rows: GridRow[]
  selectedId?: string | null
  selectedIds?: string[]
  globalFilter: string
  onSelect: (row: GridRow) => void
}

function SortIcon({ direction }: { direction: false | "asc" | "desc" }) {
  if (direction === "asc") return <ArrowUp className="size-3.5" />
  if (direction === "desc") return <ArrowDown className="size-3.5" />
  return <ArrowUpDown className="size-3.5 opacity-50" />
}

export function DataGrid({
  columns,
  rows,
  selectedId = null,
  selectedIds,
  globalFilter,
  onSelect,
}: DataGridProps) {
  const [sorting, setSorting] = useState<SortingState>([])

  const columnDefs = useMemo<ColumnDef<GridRow>[]>(
    () =>
      columns.map((column) => ({
        accessorKey: column.id,
        header: ({ column: tableColumn }) => (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="-ml-2 h-7 px-2"
            onClick={() => tableColumn.toggleSorting()}
          >
            {column.label}
            <SortIcon direction={tableColumn.getIsSorted()} />
          </Button>
        ),
        cell: ({ getValue }) => displayCell(getValue()),
      })),
    [columns],
  )

  const table = useReactTable({
    data: rows,
    columns: columnDefs,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  })

  return (
    <Table>
      <TableHeader className="bg-background sticky top-0 z-10">
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id} className="hover:bg-transparent">
            {headerGroup.headers.map((header) => (
              <TableHead key={header.id}>
                {header.isPlaceholder
                  ? null
                  : flexRender(header.column.columnDef.header, header.getContext())}
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.length ? (
          table.getRowModel().rows.map((row) => {
            const selected = selectedIds?.includes(row.id) ?? row.id === selectedId
            return (
              <TableRow
                key={row.id}
                data-state={selected ? "selected" : undefined}
                className="cursor-pointer"
                onClick={() => onSelect(row.original)}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            )
          })
        ) : (
          <TableRow className="hover:bg-transparent">
            <TableCell colSpan={Math.max(columns.length, 1)} className="h-16 text-center">
              No matching rows.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  )
}
