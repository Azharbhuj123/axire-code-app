import { useState } from "react"
import { cn } from "@/lib/utils"
import { formatCurrency } from "@/utils/format"
import { leadStages, type Lead, type LeadStage } from "../types"
import { LeadCard } from "./lead-card"

/** Phone pipeline: a row of scrollable stage chips (with counts) and the cards of the chosen stage underneath. */
export function MobilePipeline({ leads, onMove }: { leads: Lead[]; onMove: (id: string, stage: LeadStage) => void }) {
  const [stage, setStage] = useState<LeadStage>(leadStages[0].id)
  const items = leads.filter((l) => l.stage === stage)
  const total = items.reduce((s, l) => s + l.estimatedValue, 0)
  return (
    <div className="space-y-3">
      <div role="tablist" aria-label="Pipeline stages" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {leadStages.map((s) => {
          const count = leads.filter((l) => l.stage === s.id).length
          const active = s.id === stage
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStage(s.id)}
              className={cn(
                "flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-[13px] font-medium whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active ? "border-success-border bg-accent text-accent-foreground" : "border-border bg-card text-muted-foreground",
              )}
            >
              {s.label}
              <span className="tabular-nums">{count}</span>
            </button>
          )
        })}
      </div>
      <p className="px-1 text-[11px] text-muted-foreground">{formatCurrency(total)} in stage</p>
      <div className="space-y-3">
        {items.map((l) => (
          <LeadCard key={l.id} lead={l} dragging={false} onMove={(s) => onMove(l.id, s)} onDragStart={() => {}} onDragEnd={() => {}} />
        ))}
        {items.length === 0 && <p className="rounded-2xl border border-dashed border-border px-4 py-8 text-center text-xs text-muted-foreground">No leads in this stage.</p>}
      </div>
    </div>
  )
}
