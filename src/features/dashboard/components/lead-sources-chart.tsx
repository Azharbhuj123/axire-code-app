import { Card } from "@/components/ui/card"

export interface LeadSource {
  name: string
  leads: number
}

/** Figma: Chart / Lead sources. The top source is lime, the rest dark green. Labels carry the data, not color alone. */
export function LeadSourcesChart({ sources }: { sources: LeadSource[] }) {
  const max = Math.max(...sources.map((s) => s.leads), 1)
  return (
    <Card className="gap-5 p-5">
      <h3 className="text-base font-semibold">Where your next job comes from</h3>
      <ul className="space-y-4">
        {sources.map((s, i) => (
          <li key={s.name} className="grid grid-cols-[8rem_1fr_4rem] items-center gap-3 text-[11px]">
            <span className="font-medium">{s.name}</span>
            <div className="h-2 rounded-sm bg-muted" role="img" aria-label={`${s.name}: ${s.leads} leads`}>
              <div className={i === 0 ? "h-2 rounded-sm bg-primary" : "h-2 rounded-sm bg-success"} style={{ width: `${(s.leads / max) * 100}%` }} />
            </div>
            <span className="text-[10px] text-muted-foreground">{s.leads} leads</span>
          </li>
        ))}
      </ul>
    </Card>
  )
}
