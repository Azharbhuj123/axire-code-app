import { useState } from "react"
import { formatCurrency } from "@/utils/format"
import { cn } from "@/lib/utils"
import { leadStages, type Lead, type LeadStage } from "../types"
import { LeadCard } from "./lead-card"

/** Figma: Pipeline. One column per stage, horizontally scrollable; each header shows its count and value. */
export function PipelineBoard({ leads, onMove }: { leads: Lead[]; onMove: (id: string, stage: LeadStage) => void }) {
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [overStage, setOverStage] = useState<LeadStage | null>(null)

  return (
    <div className="thin-scrollbar -mx-1 flex items-start gap-4 overflow-x-auto px-1 pb-3">
      {leadStages.map((stage) => {
        const items = leads.filter((l) => l.stage === stage.id)
        const total = items.reduce((s, l) => s + l.estimatedValue, 0)
        const over = overStage === stage.id
        return (
          <section
            key={stage.id}
            aria-label={stage.label}
            onDragOver={(e) => {
              if (!draggingId) return
              e.preventDefault()
              e.dataTransfer.dropEffect = "move"
              setOverStage(stage.id)
            }}
            onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOverStage(null)}
            onDrop={(e) => {
              e.preventDefault()
              const id = e.dataTransfer.getData("text/plain")
              const lead = leads.find((l) => l.id === id)
              if (lead && lead.stage !== stage.id) onMove(id, stage.id)
              setDraggingId(null)
              setOverStage(null)
            }}
            className={cn("flex max-h-[max(20rem,calc(100svh-30rem))] w-[288px] shrink-0 flex-col rounded-2xl bg-black/[0.04] p-2 transition-colors", over && "bg-accent ring-2 ring-inset ring-primary")}
          >
            <header className="flex items-center justify-between gap-2 px-2.5 pt-1.5 pb-3">
              <h3 className="text-[13px] font-semibold">{stage.label}</h3>
              <span className="rounded-full bg-card px-2 py-0.5 text-[10px] font-semibold tabular-nums">{items.length}</span>
              <span className="sr-only">{formatCurrency(total)}</span>
            </header>
            <p className="-mt-2 mb-3 px-2.5 text-[11px] text-muted-foreground">{formatCurrency(total)} in stage</p>
            <div className="min-h-0 space-y-2.5 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {items.map((l) => (
                <LeadCard key={l.id} lead={l} dragging={draggingId === l.id} onMove={(s) => onMove(l.id, s)} onDragStart={() => setDraggingId(l.id)} onDragEnd={() => { setDraggingId(null); setOverStage(null) }} />
              ))}
              {items.length === 0 && <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-[11px] text-muted-foreground">Drop a lead here</p>}
            </div>
          </section>
        )
      })}
    </div>
  )
}
