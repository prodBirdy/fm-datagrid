import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { notifyHost, patchData, setSelection } from "@/lib/filemaker"
import type { FormField, FormPayload, FormRecord } from "@/lib/types"

function FieldControl({
  field,
  value,
  onChange,
}: {
  field: FormField
  value: string
  onChange: (value: string) => void
}) {
  if (field.type === "textarea") {
    return <Textarea id={field.id} value={value} onChange={(event) => onChange(event.target.value)} />
  }
  if (field.type === "select") {
    return (
      <select
        id={field.id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="border-input bg-background h-8 w-full rounded-md border px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
      >
        {(field.options ?? []).map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    )
  }
  return (
    <Input
      id={field.id}
      type={field.type === "number" ? "number" : field.type === "date" ? "date" : "text"}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  )
}

export function FormWidget({ data }: { data: FormPayload }) {
  function update(id: string, value: string): void {
    const record: FormRecord = { ...data.record, [id]: value }
    patchData({ ...data, record })
    setSelection(record)
  }

  function submit(): void {
    setSelection(data.record)
    notifyHost("submit", { record: data.record })
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="min-h-0 flex-1 overflow-auto p-2">
        <div className="grid gap-2">
          {data.fields.map((field) => (
            <div key={field.id} className="grid gap-1">
              <Label htmlFor={field.id}>{field.label}</Label>
              <FieldControl
                field={field}
                value={String(data.record[field.id] ?? "")}
                onChange={(value) => update(field.id, value)}
              />
            </div>
          ))}
          {data.fields.length === 0 ? (
            <p className="text-muted-foreground text-sm">No fields.</p>
          ) : null}
        </div>
      </div>
      <div className="flex justify-end border-t px-2 py-1.5">
        <Button type="button" onClick={submit}>
          Submit
        </Button>
      </div>
    </div>
  )
}
