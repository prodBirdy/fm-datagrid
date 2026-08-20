import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { notifyHost, patchData, setSelection } from "@/lib/filemaker"
import type { DateRangePayload } from "@/lib/types"

export function DateRangeWidget({ data }: { data: DateRangePayload }) {
  function update(key: "start" | "end", value: string): void {
    const next = { ...data, [key]: value }
    patchData(next)
    setSelection({ start: next.start, end: next.end })
  }

  function apply(): void {
    const range = { start: data.start, end: data.end }
    setSelection(range)
    notifyHost("apply", range)
  }

  return (
    <div className="flex h-full flex-col">
      <div className="grid gap-3 p-3">
        <div className="grid gap-1">
          <Label htmlFor="start">From</Label>
          <Input
            id="start"
            type="date"
            value={data.start}
            onChange={(event) => update("start", event.target.value)}
          />
        </div>
        <div className="grid gap-1">
          <Label htmlFor="end">To</Label>
          <Input
            id="end"
            type="date"
            value={data.end}
            onChange={(event) => update("end", event.target.value)}
          />
        </div>
        <Button type="button" onClick={apply}>
          Apply
        </Button>
      </div>
    </div>
  )
}
