import { useSyncExternalStore } from "react"

import { Button } from "@/components/ui/button"
import { getState, showDemo, subscribe } from "@/lib/filemaker"
import type {
  DateRangePayload,
  FormPayload,
  GridPayload,
  KanbanPayload,
  PickerPayload,
} from "@/lib/types"
import { WIDGET_IDS, WIDGET_LABELS } from "@/lib/widgets"
import { DateRangeWidget } from "@/widgets/date-range-widget"
import { FormWidget } from "@/widgets/form-widget"
import { GridWidget } from "@/widgets/grid-widget"
import { KanbanWidget } from "@/widgets/kanban-widget"
import { PickerWidget } from "@/widgets/picker-widget"

export default function App() {
  const state = useSyncExternalStore(subscribe, getState, getState)

  return (
    <div className="flex h-full w-full flex-col">
      {state.demoChrome ? (
        <nav className="flex flex-wrap gap-1 border-b px-1.5 py-1">
          {WIDGET_IDS.map((id) => (
            <Button
              key={id}
              type="button"
              size="sm"
              variant={state.widget === id ? "default" : "ghost"}
              onClick={() => showDemo(id)}
            >
              {WIDGET_LABELS[id]}
            </Button>
          ))}
        </nav>
      ) : null}
      <div className="min-h-0 flex-1 overflow-hidden">
        {state.error ? (
          <p className="text-destructive p-3 text-sm">{state.error}</p>
        ) : state.waitingForFileMaker ? (
          <p className="text-muted-foreground p-3 text-sm">Waiting for FileMaker data…</p>
        ) : state.widget === "form" ? (
          <FormWidget data={state.data as FormPayload} />
        ) : state.widget === "picker" ? (
          <PickerWidget data={state.data as PickerPayload} />
        ) : state.widget === "kanban" ? (
          <KanbanWidget data={state.data as KanbanPayload} />
        ) : state.widget === "date-range" ? (
          <DateRangeWidget data={state.data as DateRangePayload} />
        ) : (
          <GridWidget data={state.data as GridPayload} />
        )}
      </div>
    </div>
  )
}
