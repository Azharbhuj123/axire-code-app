import { Skeleton } from "@/components/ui/skeleton"
import { formatDuration } from "@/utils/format"
import type { CallsSummary } from "../types"

/** Figma: Call performance summary. Inverted strip of the day's numbers. */
export function CallSummaryStrip({ summary, isLoading }: { summary?: CallsSummary; isLoading?: boolean }) {
  const stats = summary
    ? [
        { label: "Total calls", value: String(summary.total) },
        { label: "AI answered", value: String(summary.aiAnswered), accent: true },
        { label: "Escalated to owner", value: String(summary.escalated) },
        { label: "Missed calls", value: String(summary.missed) },
        { label: "Average duration", value: formatDuration(summary.averageDurationSeconds) },
        { label: "Leads qualified", value: String(summary.leadsQualified) },
      ]
    : []
  return (
    <section aria-label="Call performance" className="rounded-xl bg-inverse px-6 py-5 text-inverse-foreground">
      {isLoading || !summary ? (
        <Skeleton className="h-12 w-full bg-white/15" />
      ) : (
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 xl:grid-cols-6">
          {stats.map((s) => (
            <div key={s.label}>
              <dd className={s.accent ? "text-2xl leading-8 font-semibold text-primary" : "text-2xl leading-8 font-semibold"}>{s.value}</dd>
              <dt className="mt-1 text-[11px]">{s.label}</dt>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}
