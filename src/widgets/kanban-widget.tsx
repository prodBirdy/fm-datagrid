import { useState } from "react"

import { notifyHost, patchData, setSelection } from "@/lib/filemaker"
import { cn } from "@/lib/utils"
import type { KanbanCard, KanbanPayload } from "@/lib/types"

export function KanbanWidget({ data }: { data: KanbanPayload }) {
  const [activeId, setActiveId] = useState<string | null>(null)

  function move(id: string, to: string): void {
    const card = data.cards.find((item) => item.id === id)
    if (!card || card.column === to) return
    const from = card.column
    const cards = data.cards.map((item) => (item.id === id ? { ...item, column: to } : item))
    const next = { ...card, column: to }
    patchData({ ...data, cards })
    setSelection(next)
    setActiveId(id)
    notifyHost("move", { id, from, to })
  }

  return (
    <div className="flex h-full min-h-0 gap-2 overflow-x-auto p-2">
      {data.columns.map((column) => {
        const cards = data.cards.filter((card) => card.column === column.id)
        return (
          <section
            key={column.id}
            className="bg-muted/40 flex w-56 shrink-0 flex-col rounded-md border"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault()
              const id = event.dataTransfer.getData("text/plain")
              if (id) move(id, column.id)
            }}
            onClick={() => {
              if (activeId) move(activeId, column.id)
            }}
          >
            <header className="flex items-center justify-between px-2 py-1.5">
              <h2 className="text-xs font-medium">{column.label}</h2>
              <span className="text-muted-foreground text-xs">{cards.length}</span>
            </header>
            <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-auto p-1.5 pt-0">
              {cards.map((card) => (
                <KanbanCardView
                  key={card.id}
                  card={card}
                  active={activeId === card.id}
                  onSelect={() => setActiveId(card.id)}
                />
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}

function KanbanCardView({
  card,
  active,
  onSelect,
}: {
  card: KanbanCard
  active: boolean
  onSelect: () => void
}) {
  return (
    <article
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", card.id)
        onSelect()
      }}
      onClick={(event) => {
        event.stopPropagation()
        onSelect()
      }}
      className={cn(
        "bg-background cursor-grab rounded-md border px-2 py-1.5 shadow-xs",
        active && "ring-ring ring-2",
      )}
    >
      <p className="text-sm font-medium">{card.title}</p>
      {card.subtitle ? <p className="text-muted-foreground text-xs">{card.subtitle}</p> : null}
    </article>
  )
}
