export type GridColumn = {
  id: string
  label: string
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

export type SelectMessage = {
  action: "select"
  row: GridRow
}

export type FMGridAPI = {
  setData: (json: string | GridPayload) => void
  getSelection: () => GridRow | null
  clear: () => void
  configure: (options: { scriptName?: string }) => void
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
    FMGrid: FMGridAPI
    FMGrid_setData: FMGridAPI["setData"]
    FMGrid_getSelection: FMGridAPI["getSelection"]
    FMGrid_clear: FMGridAPI["clear"]
  }
}
