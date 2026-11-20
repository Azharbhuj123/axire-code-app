import { Link } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Icon } from "@/components/shared/icon"
import { formatCurrency } from "@/utils/format"
import { cn } from "@/lib/utils"
import { leadStages, type Lead, type LeadStage } from "../types"

interface Props {
  lead: Lead
  dragging?: boolean
  onMove: (stage: LeadStage) => void
  onDragStart: () => void
  onDragEnd: () => void
}

/** Figma: Lead card. Drag it to another stage, or use the menu (keyboard and touch friendly). */
export function LeadCard({ lead, dragging, onMove, onDragStart, onDragEnd }: Props) {
  return (
    <article
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", lead.id)
        e.dataTransfer.effectAllowed = "move"
        // Mark the card as dragging after the browser has taken its drag image, so the ghost is not faded.
        requestAnimationFrame(onDragStart)
      }}
      onDragEnd={onDragEnd}
      className={cn("relative cursor-grab rounded-xl border border-transparent bg-card p-3.5 shadow-xs transition hover:-translate-y-px hover:border-primary/60 hover:shadow-md", dragging && "opacity-40")}
    >
      <div className="flex items-start justify-between gap-2">
        <Badge variant={lead.priority ? "warning" : "success"} className="h-[25px] text-[10px]">
          {lead.priority ? "High priority" : lead.statusLabel}
        </Badge>
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={`Move ${lead.name} to another stage`}
            className="grid size-7 cursor-pointer place-items-center rounded-md outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-muted"
          >
            <Icon name="grid" size={16} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 rounded-xl p-1.5">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-[10px] tracking-wide uppercase">Move to</DropdownMenuLabel>
              {leadStages.map((s) => (
                <DropdownMenuItem key={s.id} disabled={s.id === lead.stage} className="h-8 cursor-pointer rounded-lg text-xs" onClick={() => onMove(s.id)}>
                  {s.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <Link draggable={false} to={`/leads/${lead.id}`} className="mt-2.5 block cursor-pointer text-sm font-semibold outline-none after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:ring-2 focus-visible:ring-ring">
        <span className="relative">{lead.name}</span>
      </Link>
      <p className="mt-1.5 text-[11px] text-muted-foreground">
        {lead.estimatedValue > 0 ? formatCurrency(lead.estimatedValue) : "Value TBD"} · {lead.service}
      </p>
      <p className="mt-3 border-t border-border pt-2.5 text-[10px] text-muted-foreground">{lead.meta}</p>
    </article>
  )
}
