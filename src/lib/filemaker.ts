import { demoPayload } from "@/lib/demo-data"
import { parseGridPayload } from "@/lib/parse-data"
import type { FMGridAPI, GridPayload, GridRow } from "@/lib/types"

export const DEFAULT_SCRIPT_NAME = "FMGrid_OnSelect"
export const FILEMAKER_READY_MS = 400

export type GridState = {
  payload: GridPayload
  selection: GridRow | null
  error: string | null
  waitingForFileMaker: boolean
  scriptName: string
}

type Listener = () => void

const listeners = new Set<Listener>()

function emptyPayload(): GridPayload {
  return { columns: [], rows: [] }
}

function queryParam(name: string): string | null {
  return new URLSearchParams(window.location.search).get(name)
}

function initialScriptName(): string {
  return queryParam("script")?.trim() || DEFAULT_SCRIPT_NAME
}

let state: GridState = {
  payload: emptyPayload(),
  selection: null,
  error: null,
  waitingForFileMaker: false,
  scriptName: initialScriptName(),
}

function emit(): void {
  for (const listener of listeners) listener()
}

export function getState(): GridState {
  return state
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function hasFileMaker(): boolean {
  const fm = window.FileMaker
  return Boolean(fm && (fm.PerformScript || fm.PerformScriptWithOption))
}

export function performFileMakerScript(
  scriptName: string,
  parameter: string,
  option?: string,
): boolean {
  const fm = window.FileMaker
  if (!fm) return false
  try {
    if (option != null && typeof fm.PerformScriptWithOption === "function") {
      fm.PerformScriptWithOption(scriptName, parameter, option)
      return true
    }
    if (typeof fm.PerformScript === "function") {
      fm.PerformScript(scriptName, parameter)
      return true
    }
    if (typeof fm.PerformScriptWithOption === "function") {
      fm.PerformScriptWithOption(scriptName, parameter, "0")
      return true
    }
  } catch {
    return false
  }
  return false
}

export function setData(json: string | GridPayload): void {
  try {
    const payload = parseGridPayload(json)
    state = {
      ...state,
      payload,
      selection: null,
      error: null,
      waitingForFileMaker: false,
      scriptName: payload.scriptName ?? state.scriptName,
    }
    emit()
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid grid JSON."
    state = { ...state, error: message, waitingForFileMaker: false }
    emit()
  }
}

export function getSelection(): GridRow | null {
  return state.selection
}

export function clear(): void {
  state = {
    ...state,
    payload: emptyPayload(),
    selection: null,
    error: null,
    waitingForFileMaker: false,
  }
  emit()
}

export function configure(options: { scriptName?: string }): void {
  if (options.scriptName?.trim()) {
    state = { ...state, scriptName: options.scriptName.trim() }
    emit()
  }
}

export function selectRow(row: GridRow): void {
  state = { ...state, selection: row }
  emit()
  performFileMakerScript(
    state.scriptName,
    JSON.stringify({ action: "select", row } satisfies { action: "select"; row: GridRow }),
  )
}

export function applyTheme(): void {
  const theme = queryParam("theme")
  const dark =
    theme === "dark" ||
    (theme !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches)
  document.documentElement.classList.toggle("dark", dark)
}

function shouldForceDemo(): boolean {
  return queryParam("demo") === "1"
}

function shouldForceEmpty(): boolean {
  return queryParam("empty") === "1"
}

export function bootDemoOrFileMaker(): void {
  if (shouldForceEmpty()) {
    state = { ...state, waitingForFileMaker: true }
    emit()
    return
  }
  if (shouldForceDemo() || !hasFileMaker()) {
    setData(demoPayload)
    return
  }
  state = { ...state, waitingForFileMaker: true }
  emit()
}

export function scheduleHostDetection(): void {
  if (shouldForceDemo() || shouldForceEmpty() || hasFileMaker()) {
    bootDemoOrFileMaker()
    return
  }

  state = { ...state, waitingForFileMaker: true }
  emit()

  window.setTimeout(() => {
    if (state.payload.rows.length > 0 || state.error) return
    if (hasFileMaker() && !shouldForceDemo()) {
      state = { ...state, waitingForFileMaker: true }
      emit()
      return
    }
    setData(demoPayload)
  }, FILEMAKER_READY_MS)
}

export function installFMGrid(): FMGridAPI {
  const api: FMGridAPI = {
    setData,
    getSelection,
    clear,
    configure,
  }

  window.FMGrid = api
  window.FMGrid_setData = (json) => api.setData(json)
  window.FMGrid_getSelection = () => api.getSelection()
  window.FMGrid_clear = () => api.clear()
  return api
}
