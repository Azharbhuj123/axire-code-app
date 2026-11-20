import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, XAxis, YAxis } from "recharts"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export interface RevenuePoint {
  label: string
  value: number
}

interface Props {
  title?: string
  subtitle: string
  total: string
  change?: string
  points: RevenuePoint[]
  /** How many trailing bars are highlighted in lime. */
  highlightLast?: number
}

/** Figma: Chart / Revenue trend. Older bars pale, recent bars lime. */
export function RevenueChart({ title = "Revenue overview", subtitle, total, change, points, highlightLast = 3 }: Props) {
  return (
    <Card className="gap-4 p-5">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-base font-semibold">{title}</h3>
          <p className="text-[11px] text-muted-foreground">{subtitle}</p>
        </div>
        <Badge variant="neutral" className="h-[25px] text-[10px]">This month</Badge>
      </div>
      <div className="flex items-baseline gap-4">
        <span className="text-[30px] leading-9 font-semibold">{total}</span>
        {change && <span className="text-xs font-semibold text-success">{change}</span>}
      </div>
      <div className="h-[130px]" role="img" aria-label={`${title}: ${total}`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={points} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} interval="preserveStartEnd" />
            <YAxis width={32} tickLine={false} axisLine={false} tick={{ fontSize: 9, fill: "var(--muted-foreground)" }} tickFormatter={(v: number) => `$${v / 1000}k`} />
            <Bar dataKey="value" radius={4} maxBarSize={22} isAnimationActive={false}>
              {points.map((p, i) => (
                <Cell key={p.label} fill={i >= points.length - highlightLast ? "var(--primary)" : "var(--success-muted)"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
