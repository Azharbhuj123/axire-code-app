import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { AnimatedValue } from "@/components/shared/animated-value"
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
    <Card className="h-full gap-0 p-5">
      <h3 className="text-base font-semibold">Your business, moving forward</h3>
      {isLoading || !pulse ? (
        <Skeleton className="my-auto h-14 w-full" />
      ) : (
        <dl className="my-auto grid grid-cols-2 gap-x-4 gap-y-6 py-6 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label}>
              <dd className="text-[28px] leading-9 font-semibold tracking-tight"><AnimatedValue value={s.value} /></dd>
              <dt className="mt-1.5 text-[11px] text-muted-foreground">{s.label}</dt>
            </div>
          ))}
        </dl>
      )}
      <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1 border-t border-border pt-5 text-[10px]">
        <span className="text-[11px] font-semibold">Recent activity</span>
        <span className="text-muted-foreground">
          {pulse?.recentActivity ? `${pulse.recentActivity.text} · ${pulse.recentActivity.ago}` : isLoading ? "Loading…" : "No recent activity"}
        </span>
      </div>
    </Card>
  )
}
