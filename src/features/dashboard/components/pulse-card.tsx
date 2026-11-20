import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { formatCurrency } from "@/utils/format"
import type { DashboardSummary } from "../types"

/** Figma: Business pulse. Four headline numbers and the latest activity. */
export function PulseCard({ pulse, isLoading }: { pulse?: DashboardSummary["pulse"]; isLoading?: boolean }) {
  const stats = pulse
    ? [
        { value: `${pulse.leadConversionPercent}%`, label: "Lead conversion" },
        { value: String(pulse.activeProjects), label: "Active projects" },
        { value: formatCurrency(pulse.outstanding), label: "Outstanding" },
        { value: String(pulse.pendingQuotes), label: "Pending quotes" },
      ]
    : []
  return (
    <Card className="gap-0 p-5">
      <h3 className="text-base font-semibold">Your business, moving forward</h3>
      {isLoading || !pulse ? (
        <Skeleton className="mt-8 h-14 w-full" />
      ) : (
        <dl className="mt-8 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label}>
              <dd className="text-2xl leading-8 font-semibold">{s.value}</dd>
              <dt className="mt-1 text-[10px] text-muted-foreground">{s.label}</dt>
            </div>
          ))}
        </dl>
      )}
      <div className="mt-6 flex flex-wrap items-baseline gap-x-6 gap-y-1 border-t border-border pt-5 text-[10px]">
        <span className="text-[11px] font-semibold">Recent activity</span>
        <span className="text-muted-foreground">
          {pulse?.recentActivity ? `${pulse.recentActivity.text} · ${pulse.recentActivity.ago}` : isLoading ? "Loading…" : "No recent activity"}
        </span>
      </div>
    </Card>
  )
}
