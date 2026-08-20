import type { WidgetId } from "@/lib/types"

export const WIDGET_IDS = ["grid", "form", "picker", "kanban", "date-range"] as const

export const DEFAULT_SCRIPTS: Record<WidgetId, string> = {
  grid: "FMGrid_OnSelect",
  form: "FMForm_OnSubmit",
  picker: "FMPicker_OnSelect",
  kanban: "FMKanban_OnMove",
  "date-range": "FMDateRange_OnApply",
}

export const WIDGET_LABELS: Record<WidgetId, string> = {
  grid: "Grid",
  form: "Form",
  picker: "Picker",
  kanban: "Kanban",
  "date-range": "Dates",
}

export function parseWidgetId(value: unknown): WidgetId | null {
  if (value === "data-grid" || value === "grid") return "grid"
  if (value === "form" || value === "record-editor") return "form"
  if (value === "picker" || value === "record-picker") return "picker"
  if (value === "kanban") return "kanban"
  if (value === "date-range" || value === "dates") return "date-range"
  return null
}

export function widgetFromQuery(): WidgetId {
  return parseWidgetId(new URLSearchParams(window.location.search).get("widget")) ?? "grid"
}
