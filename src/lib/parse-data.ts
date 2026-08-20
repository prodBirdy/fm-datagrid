import type {
  DateRangePayload,
  FormField,
  FormFieldType,
  FormPayload,
  FormRecord,
  GridColumn,
  GridPayload,
  GridRow,
  KanbanCard,
  KanbanColumn,
  KanbanPayload,
  PickerPayload,
  WidgetId,
  WidgetPayload,
} from "@/lib/types"
import { parseWidgetId } from "@/lib/widgets"

const FIELD_TYPES = new Set<FormFieldType>(["text", "textarea", "select", "number", "date"])

export function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null
}

export function cellText(value: unknown): string {
  if (value == null) return ""
  if (typeof value === "string") return value
  if (typeof value === "number" || typeof value === "boolean") return String(value)
  try {
    return JSON.stringify(value)
  } catch {
    return String(value)
  }
}

export function displayCell(value: unknown): string {
  return cellText(value)
}

function scriptNameOf(root: Record<string, unknown>): string | undefined {
  return typeof root.scriptName === "string" && root.scriptName.trim()
    ? root.scriptName.trim()
    : undefined
}

function normalizeRow(raw: unknown, index: number): GridRow {
  const record = asRecord(raw) ?? { value: raw }
  const id = record.id == null || record.id === "" ? String(index + 1) : String(record.id)
  return { ...record, id }
}

function normalizeColumns(raw: unknown, rows: GridRow[]): GridColumn[] {
  if (Array.isArray(raw) && raw.length > 0) {
    return raw.map((column, index) => {
      if (typeof column === "string") return { id: column, label: column }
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
  if (!root) throw new Error("Grid JSON must be an object with columns and rows.")
  const rows = (Array.isArray(root.rows) ? root.rows : []).map(normalizeRow)
  return {
    columns: normalizeColumns(root.columns ?? root.fields, rows),
    rows,
    scriptName: scriptNameOf(root),
  }
}

export function parseFormPayload(input: unknown): FormPayload {
  const parsed = typeof input === "string" ? JSON.parse(input) : input
  const root = asRecord(parsed)
  if (!root) throw new Error("Form JSON must be an object with fields and record.")

  const rawFields = Array.isArray(root.fields) ? root.fields : []
  const fields: FormField[] = rawFields.map((field, index) => {
    if (typeof field === "string") {
      return { id: field, label: field, type: "text" }
    }
    const record = asRecord(field)
    const id = String(record?.id ?? `field${index + 1}`)
    const typeRaw = String(record?.type ?? "text")
    const type: FormFieldType = FIELD_TYPES.has(typeRaw as FormFieldType)
      ? (typeRaw as FormFieldType)
      : "text"
    const options = Array.isArray(record?.options)
      ? record.options.map((option) => String(option))
      : undefined
    return {
      id,
      label: String(record?.label ?? id),
      type,
      field: record?.field == null ? undefined : String(record.field),
      options,
    }
  })

  const rawRecord = asRecord(root.record) ?? asRecord(root.row) ?? {}
  const record: FormRecord = {
    ...rawRecord,
    id: rawRecord.id == null ? "" : String(rawRecord.id),
  }

  return { fields, record, scriptName: scriptNameOf(root) }
}

export function parsePickerPayload(input: unknown): PickerPayload {
  const grid = parseGridPayload(input)
  const root = asRecord(typeof input === "string" ? JSON.parse(input) : input)
  return {
    ...grid,
    multiple: Boolean(root?.multiple),
  }
}

export function parseKanbanPayload(input: unknown): KanbanPayload {
  const parsed = typeof input === "string" ? JSON.parse(input) : input
  const root = asRecord(parsed)
  if (!root) throw new Error("Kanban JSON must be an object with columns and cards.")

  const declaredColumns: KanbanColumn[] = (Array.isArray(root.columns) ? root.columns : []).map(
    (column, index) => {
      if (typeof column === "string") return { id: column, label: column }
      const record = asRecord(column)
      const id = String(record?.id ?? `col${index + 1}`)
      return { id, label: String(record?.label ?? id) }
    },
  )

  const cards: KanbanCard[] = (Array.isArray(root.cards) ? root.cards : []).map((card, index) => {
    const record = asRecord(card) ?? {}
    const column = String(record.column ?? record.status ?? declaredColumns[0]?.id ?? "")
    return {
      id: record.id == null ? String(index + 1) : String(record.id),
      title: String(record.title ?? record.name ?? record.id ?? `Card ${index + 1}`),
      column,
      subtitle: record.subtitle == null ? undefined : String(record.subtitle),
    }
  })

  const inferred = [...new Set(cards.map((card) => card.column).filter(Boolean))].map((id) => ({
    id,
    label: id,
  }))
  const columns = declaredColumns.length > 0 ? declaredColumns : inferred

  return { columns, cards, scriptName: scriptNameOf(root) }
}

export function parseDateRangePayload(input: unknown): DateRangePayload {
  const parsed = typeof input === "string" ? JSON.parse(input) : input
  const root = asRecord(parsed)
  if (!root) throw new Error("Date-range JSON must be an object with start and end.")
  const record = asRecord(root.record)
  return {
    start: String(root.start ?? root.from ?? record?.start ?? ""),
    end: String(root.end ?? root.to ?? record?.end ?? ""),
    scriptName: scriptNameOf(root),
  }
}

export function emptyPayload(widget: WidgetId): WidgetPayload {
  if (widget === "form") return { fields: [], record: { id: "" } }
  if (widget === "picker") return { columns: [], rows: [], multiple: false }
  if (widget === "kanban") return { columns: [], cards: [] }
  if (widget === "date-range") return { start: "", end: "" }
  return { columns: [], rows: [] }
}

export function parseWidgetPayload(input: unknown, fallback: WidgetId): {
  widget: WidgetId
  data: WidgetPayload
  scriptName?: string
} {
  const parsed = typeof input === "string" ? JSON.parse(input) : input
  const root = asRecord(parsed)
  const widget = parseWidgetId(root?.widget) ?? fallback
  if (widget === "form") {
    const data = parseFormPayload(parsed)
    return { widget, data, scriptName: data.scriptName }
  }
  if (widget === "picker") {
    const data = parsePickerPayload(parsed)
    return { widget, data, scriptName: data.scriptName }
  }
  if (widget === "kanban") {
    const data = parseKanbanPayload(parsed)
    return { widget, data, scriptName: data.scriptName }
  }
  if (widget === "date-range") {
    const data = parseDateRangePayload(parsed)
    return { widget, data, scriptName: data.scriptName }
  }
  const data = parseGridPayload(parsed)
  return { widget, data, scriptName: data.scriptName }
}
