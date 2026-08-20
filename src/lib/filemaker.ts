import { demoFor } from "@/lib/demo-data"
import { emptyPayload, parseWidgetPayload } from "@/lib/parse-data"
import type { FMWidgetAPI, WidgetId, WidgetPayload } from "@/lib/types"
import { DEFAULT_SCRIPTS, parseWidgetId, widgetFromQuery } from "@/lib/widgets"

export const FILEMAKER_READY_MS = 400

export type WidgetState = {
  widget: WidgetId
  data: WidgetPayload
  selection: unknown
  error: string | null
  waitingForFileMaker: boolean
  scriptName: string
  demoChrome: boolean
}

type Listener = () => void

const listeners = new Set<Listener>()

export function queryParam(name: string): string | null {
  return new URLSearchParams(window.location.search).get(name)
}

function scriptOverride(): string | null {
  return queryParam("script")?.trim() || null
}

function scriptFor(widget: WidgetId): string {
  return scriptOverride() || DEFAULT_SCRIPTS[widget]
}

let state: WidgetState = {
  widget: widgetFromQuery(),
  data: emptyPayload(widgetFromQuery()),
  selection: null,
  error: null,
  waitingForFileMaker: false,
  scriptName: scriptFor(widgetFromQuery()),
  demoChrome: false,
}

function emit(): void {
  for (const listener of listeners) listener()
}

export function getState(): WidgetState {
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

export function notifyHost(action: string, extra: Record<string, unknown>): boolean {
  return performFileMakerScript(
    state.scriptName,
    JSON.stringify({ action, widget: state.widget, ...extra }),
  )
}

function setWidgetUrl(widget: WidgetId): void {
  const url = new URL(window.location.href)
  url.searchParams.set("widget", widget)
  window.history.replaceState(null, "", url)
}

export function setData(json: string | WidgetPayload): void {
  try {
    const parsed = parseWidgetPayload(json, state.widget)
    state = {
      ...state,
      widget: parsed.widget,
      data: parsed.data,
      selection: null,
      error: null,
      waitingForFileMaker: false,
      scriptName: parsed.scriptName ?? scriptFor(parsed.widget),
    }
    emit()
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid widget JSON."
    state = { ...state, error: message, waitingForFileMaker: false }
    emit()
  }
}

export function getSelection(): unknown {
  return state.selection
}

export function setSelection(selection: unknown): void {
  state = { ...state, selection }
  emit()
}

export function patchData(data: WidgetPayload): void {
  state = { ...state, data }
  emit()
}

export function clear(): void {
  state = {
    ...state,
    data: emptyPayload(state.widget),
    selection: null,
    error: null,
    waitingForFileMaker: false,
  }
  emit()
}

export function configure(options: { scriptName?: string; widget?: string }): void {
  const nextWidget = parseWidgetId(options.widget)
  if (nextWidget && nextWidget !== state.widget) {
    setWidgetUrl(nextWidget)
    state = {
      ...state,
      widget: nextWidget,
      data: emptyPayload(nextWidget),
      selection: null,
      error: null,
      scriptName: options.scriptName?.trim() || scriptFor(nextWidget),
    }
    emit()
    return
  }
  if (options.scriptName?.trim()) {
    state = { ...state, scriptName: options.scriptName.trim() }
    emit()
  }
}

export function showDemo(widget: WidgetId = state.widget): void {
  setWidgetUrl(widget)
  state = {
    ...state,
    widget,
    scriptName: scriptFor(widget),
    demoChrome: !hasFileMaker() || queryParam("demo") === "1",
  }
  setData(demoFor(widget))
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

export function scheduleHostDetection(): void {
  const widget = widgetFromQuery()
  const demoChrome = shouldForceDemo() || !hasFileMaker()
  state = { ...state, widget, scriptName: scriptFor(widget), demoChrome }

  if (shouldForceEmpty()) {
    state = { ...state, waitingForFileMaker: true, demoChrome: false }
    emit()
    return
  }

  if (shouldForceDemo() || hasFileMaker()) {
    if (hasFileMaker() && !shouldForceDemo()) {
      state = { ...state, waitingForFileMaker: true, demoChrome: false }
      emit()
      return
    }
    showDemo(widget)
    return
  }

  state = { ...state, waitingForFileMaker: true }
  emit()

  window.setTimeout(() => {
    if (state.error) return
    if (hasFileMaker() && !shouldForceDemo()) {
      state = { ...state, waitingForFileMaker: true, demoChrome: false }
      emit()
      return
    }
    showDemo(widget)
  }, FILEMAKER_READY_MS)
}

export function installFMWidget(): FMWidgetAPI {
  const api: FMWidgetAPI = {
    get widget() {
      return state.widget
    },
    setData,
    getSelection,
    clear,
    configure,
  }

  window.FMWidget = api
  window.FMWidget_setData = (json) => api.setData(json)
  window.FMWidget_getSelection = () => api.getSelection()
  window.FMWidget_clear = () => api.clear()
  window.FMGrid = api
  window.FMGrid_setData = (json) => api.setData(json)
  window.FMGrid_getSelection = () => api.getSelection()
  window.FMGrid_clear = () => api.clear()
  return api
}
