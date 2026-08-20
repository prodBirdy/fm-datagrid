import type {
  DateRangePayload,
  FormPayload,
  GridPayload,
  KanbanPayload,
  PickerPayload,
  WidgetId,
  WidgetPayload,
} from "@/lib/types"

export const demoGrid: GridPayload = {
  columns: [
    { id: "name", label: "Name", field: "Customers::CompanyName" },
    { id: "status", label: "Status", field: "Customers::Status" },
    { id: "city", label: "City", field: "Customers::City" },
    { id: "owner", label: "Owner", field: "Customers::Owner" },
  ],
  rows: [
    { id: "1", name: "Acme", status: "Open", city: "Berlin", owner: "Ada" },
    { id: "2", name: "Northwind", status: "Open", city: "Hamburg", owner: "Linus" },
    { id: "3", name: "Contoso", status: "Pending", city: "Munich", owner: "Grace" },
    { id: "4", name: "Initech", status: "Closed", city: "Cologne", owner: "Alan" },
    { id: "5", name: "Umbrella", status: "Open", city: "Frankfurt", owner: "Barbara" },
    { id: "6", name: "Hooli", status: "Pending", city: "Stuttgart", owner: "Ken" },
    { id: "7", name: "Pied Piper", status: "Open", city: "Leipzig", owner: "Richard" },
    { id: "8", name: "Massive Dynamic", status: "Closed", city: "Dresden", owner: "Nina" },
    { id: "9", name: "Soylent", status: "Open", city: "Bremen", owner: "Otto" },
    { id: "10", name: "Wayne", status: "Pending", city: "Düsseldorf", owner: "Bruce" },
    { id: "11", name: "Stark", status: "Open", city: "Hannover", owner: "Tony" },
    { id: "12", name: "Oscorp", status: "Closed", city: "Nuremberg", owner: "Norman" },
  ],
}

export const demoForm: FormPayload = {
  fields: [
    { id: "name", label: "Name", type: "text" },
    {
      id: "status",
      label: "Status",
      type: "select",
      options: ["Open", "Pending", "Closed"],
    },
    { id: "city", label: "City", type: "text" },
    { id: "owner", label: "Owner", type: "text" },
    { id: "notes", label: "Notes", type: "textarea" },
  ],
  record: {
    id: "1",
    name: "Acme",
    status: "Open",
    city: "Berlin",
    owner: "Ada",
    notes: "Follow up on the Q3 order.",
  },
}

export const demoPicker: PickerPayload = {
  columns: [
    { id: "name", label: "Name" },
    { id: "city", label: "City" },
    { id: "status", label: "Status" },
  ],
  rows: demoGrid.rows,
  multiple: false,
}

export const demoKanban: KanbanPayload = {
  columns: [
    { id: "todo", label: "To do" },
    { id: "doing", label: "Doing" },
    { id: "done", label: "Done" },
  ],
  cards: [
    { id: "1", title: "Call Acme", column: "todo", subtitle: "Ada" },
    { id: "2", title: "Send quote", column: "todo", subtitle: "Linus" },
    { id: "3", title: "Onboard Contoso", column: "doing", subtitle: "Grace" },
    { id: "4", title: "Invoice Initech", column: "doing", subtitle: "Alan" },
    { id: "5", title: "Close Umbrella", column: "done", subtitle: "Barbara" },
    { id: "6", title: "Archive Hooli", column: "done", subtitle: "Ken" },
  ],
}

export const demoDateRange: DateRangePayload = {
  start: "2026-08-01",
  end: "2026-08-31",
}

export function demoFor(widget: WidgetId): WidgetPayload {
  if (widget === "form") return demoForm
  if (widget === "picker") return demoPicker
  if (widget === "kanban") return demoKanban
  if (widget === "date-range") return demoDateRange
  return demoGrid
}
