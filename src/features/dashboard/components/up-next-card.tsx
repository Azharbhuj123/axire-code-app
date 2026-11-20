import { Link } from "react-router-dom"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import type { DashboardSummary } from "../types"

/** Figma: Today's schedule. The next few appointments. */
export function UpNextCard({ items, isLoading }: { items?: DashboardSummary["upNext"]; isLoading?: boolean }) {
  return (
    <Card className="gap-4 p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold">Up next</h3>
        <Link to="/calendar" className="cursor-pointer text-[11px] font-medium text-success hover:underline">
          View calendar →
        </Link>
      </div>
      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-9 w-full" />
          ))}
        </div>
      ) : !items || items.length === 0 ? (
        <p className="py-8 text-center text-xs text-muted-foreground">No appointments scheduled for the rest of today.</p>
      ) : (
        <ol className="space-y-4">
          {items.map((a) => (
            <li key={a.id} className="grid grid-cols-[4.375rem_1fr] items-start gap-x-0">
              <span className="text-xs font-semibold tabular-nums">{a.time}</span>
              <span className="min-w-0">
                <span className="block text-xs font-medium">{a.name}</span>
                <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">{a.detail}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </Card>
  )
}
