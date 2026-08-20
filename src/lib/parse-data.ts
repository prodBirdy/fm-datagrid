import type { GridColumn, GridPayload, GridRow } from "@/lib/types"

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null
}

function cellText(value: unknown): string {
  if (value == null) return ""
  if (typeof value === "string") return value
  if (typeof value === "number" || typeof value === "boolean") return String(value)
  try {
    return JSON.stringify(value)
  } catch {
    return String(value)
  }
}

function normalizeRow(raw: unknown, index: number): GridRow {
  const record = asRecord(raw) ?? { value: raw }
  const id = record.id == null || record.id === "" ? String(index + 1) : String(record.id)
  return { ...record, id }
}

function normalizeColumns(raw: unknown, rows: GridRow[]): GridColumn[] {
  if (Array.isArray(raw) && raw.length > 0) {
    return raw.map((column, index) => {
      if (typeof column === "string") {
        return { id: column, label: column }
      }
      const record = asRecord(column)
      const id = String(record?.id ?? record?.field ?? `col${index + 1}`)
      const label = String(record?.label ?? record?.name ?? id)
      return { id, label }
    })
  }

  const keys = new Set<string>()
  for (const row of rows) {
    for (const key of Object.keys(row)) {
      if (key !== "id") keys.add(key)
    }
  }
  return [...keys].map((id) => ({ id, label: id }))
}

export function parseGridPayload(input: unknown): GridPayload {
  const parsed = typeof input === "string" ? JSON.parse(input) : input
  const root = asRecord(parsed)

  if (!root) {
    throw new Error("Grid JSON must be an object with columns and rows.")
  }

  const rawRows = Array.isArray(root.rows) ? root.rows : []
  const rows = rawRows.map(normalizeRow)
  const columns = normalizeColumns(root.columns, rows)
  const scriptName =
    typeof root.scriptName === "string" && root.scriptName.trim()
      ? root.scriptName.trim()
      : undefined

  return { columns, rows, scriptName }
}

export function displayCell(value: unknown): string {
  return cellText(value)
}
