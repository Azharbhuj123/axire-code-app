import { Link } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Icon, type IconName } from "@/components/shared/icon"
import { cn } from "@/lib/utils"
import type { DashboardSummary } from "../types"

type Appointment = DashboardSummary["upNext"][number]

const kindLabel: Record<NonNullable<Appointment["kind"]>, { label: string; icon: IconName }> = {
  visit: { label: "Visit", icon: "job" },
  phone: { label: "Phone", icon: "phone" },
  virtual: { label: "Virtual", icon: "calendar" },
}

/** Figma: Today's schedule. A timeline of the next appointments; the first one is highlighted. */
export function UpNextCard({ items, isLoading }: { items?: Appointment[]; isLoading?: boolean }) {
  return (
    <Card className="gap-5 p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold">Up next</h3>
        <Link
          to="/calendar"
          className="cursor-pointer rounded-md px-2 py-1 text-[11px] font-medium text-success outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          View calendar →
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : !items || items.length === 0 ? (
        <div className="grid place-items-center py-8 text-center">
          <p className="text-sm font-semibold">Nothing else today</p>
          <p className="mt-1 text-xs text-muted-foreground">No appointments scheduled for the rest of today.</p>
        </div>
      ) : (
        <ol>
          {items.map((a, i) => {
            const isNext = i === 0
            const isLast = i === items.length - 1
            const kind = a.kind ? kindLabel[a.kind] : null
            return (
              <li key={a.id} className="relative pl-6">
                {/* Timeline: dot on the left, connector down to the next row. */}
                {!isLast && <span aria-hidden className="absolute top-5 bottom-[-0.25rem] left-[0.4375rem] w-px bg-border" />}
                <span
                  aria-hidden
                  className={cn("absolute top-[1.0625rem] left-0 size-3.5 rounded-full border-2 border-card", isNext ? "bg-primary ring-2 ring-primary/30" : "bg-border")}
                />
                <Link
                  to="/calendar"
                  className="group flex cursor-pointer items-center gap-4 rounded-lg px-3 py-2.5 outline-none transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="w-12 shrink-0 text-xs font-semibold tabular-nums">{a.time}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-xs font-medium">{a.name}</span>
                      {isNext && (
                        <Badge variant="success" className="h-[18px] px-1.5 text-[9px] font-semibold uppercase">
                          Next
                        </Badge>
                      )}
                    </span>
                    <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">{a.detail}</span>
                  </span>
                  {kind && (
                    <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-[10px] font-medium text-muted-foreground sm:flex">
                      <Icon name={kind.icon} size={12} />
                      {kind.label}
                    </span>
                  )}
                  <Icon name="chevron" size={14} className="shrink-0 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            )
          })}
        </ol>
      )}
    </Card>
  )
}
