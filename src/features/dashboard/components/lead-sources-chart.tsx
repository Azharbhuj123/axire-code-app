import { Bar, BarChart, Cell, LabelList, XAxis, YAxis } from "recharts"
import { Card } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart"

export interface LeadSource {
  name: string
  leads: number
}

const config = { leads: { label: "Leads", color: "var(--primary)" } } satisfies ChartConfig
const prefersReducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

function SourceTooltip({ active, payload }: { active?: boolean; payload?: { payload: LeadSource }[] }) {
  const source = payload?.[0]?.payload
  if (!active || !source) return null
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-lg">
      <p className="text-[10px] font-medium text-muted-foreground">{source.name}</p>
      <p className="text-sm font-semibold tabular-nums">{source.leads} leads</p>
    </div>
  )
}

/** Figma: Chart / Lead sources. The top source is lime, the rest dark green. Each bar is labelled, so color isn't the only cue. */
export function LeadSourcesChart({ sources }: { sources: LeadSource[] }) {
  return (
    <Card className="gap-5 p-5">
      <h3 className="text-base font-semibold">Where your next job comes from</h3>
      <ChartContainer
        config={config}
        role="img"
        aria-label="Leads by source"
        className="aspect-auto w-full justify-start [&_.recharts-surface]:outline-none"
        style={{ height: sources.length * 44 + 8 }}
      >
        <BarChart data={sources} layout="vertical" margin={{ top: 0, right: 56, bottom: 0, left: 0 }} barCategoryGap={18}>
          <XAxis type="number" hide domain={[0, "dataMax"]} />
          <YAxis type="category" dataKey="name" width={128} tickLine={false} axisLine={false} tick={{ fontSize: 11, fontWeight: 500, fill: "var(--foreground)" }} />
          <ChartTooltip cursor={{ fill: "var(--muted)", radius: 6 }} content={<SourceTooltip />} />
          <Bar
            dataKey="leads"
            barSize={8}
            radius={4}
            background={{ fill: "var(--muted)", radius: 4 }}
            isAnimationActive={!prefersReducedMotion()}
            animationDuration={700}
          >
            {sources.map((s, i) => (
              <Cell key={s.name} fill={i === 0 ? "var(--primary)" : "var(--success)"} />
            ))}
            <LabelList dataKey="leads" position="right" offset={12} formatter={(v: unknown) => `${v} leads`} style={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
          </Bar>
        </BarChart>
      </ChartContainer>
    </Card>
  )
}
