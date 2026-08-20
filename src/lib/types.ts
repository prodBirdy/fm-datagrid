export type WidgetId = "grid" | "form" | "picker" | "kanban" | "date-range"

export type GridColumn = {
  id: string
  label: string
  field?: string
}

export type GridRow = {
  id: string
  [key: string]: unknown
}

export type GridPayload = {
  columns: GridColumn[]
  rows: GridRow[]
  scriptName?: string
}

export type FormFieldType = "text" | "textarea" | "select" | "number" | "date"

export type FormField = {
  id: string
  label: string
  type: FormFieldType
  field?: string
  options?: string[]
}

export type FormRecord = {
  id: string
  [key: string]: unknown
}

export type FormPayload = {
  fields: FormField[]
  record: FormRecord
  scriptName?: string
}

export type PickerPayload = {
  columns: GridColumn[]
  rows: GridRow[]
  multiple: boolean
  scriptName?: string
}

export type KanbanColumn = {
  id: string
  label: string
}

export type KanbanCard = {
  id: string
  title: string
  column: string
  subtitle?: string
}

export type KanbanPayload = {
  columns: KanbanColumn[]
  cards: KanbanCard[]
  scriptName?: string
}

export type DateRangePayload = {
  start: string
  end: string
  scriptName?: string
}

export type WidgetPayload =
  | GridPayload
  | FormPayload
  | PickerPayload
  | KanbanPayload
  | DateRangePayload

export type FMWidgetAPI = {
  widget: WidgetId
  setData: (json: string | WidgetPayload) => void
  getSelection: () => unknown
  clear: () => void
  configure: (options: { scriptName?: string; widget?: string }) => void
}

export type FileMakerHost = {
  PerformScript?: (script: string, parameter?: string) => void
  PerformScriptWithOption?: (
    script: string,
    parameter?: string,
    option?: string,
  ) => void
}

declare global {
  interface Window {
    FileMaker?: FileMakerHost
    FMWidget: FMWidgetAPI
    FMWidget_setData: FMWidgetAPI["setData"]
    FMWidget_getSelection: FMWidgetAPI["getSelection"]
    FMWidget_clear: FMWidgetAPI["clear"]
    FMGrid: FMWidgetAPI
    FMGrid_setData: FMWidgetAPI["setData"]
    FMGrid_getSelection: FMWidgetAPI["getSelection"]
    FMGrid_clear: FMWidgetAPI["clear"]
  }
}
