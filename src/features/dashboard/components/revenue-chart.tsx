import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from "recharts"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart"
import { formatCurrency } from "@/utils/format"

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

const config = { value: { label: "Revenue", color: "var(--primary)" } } satisfies ChartConfig

const STEP = 5000
const niceCeil = (n: number) => Math.max(STEP, Math.ceil(n / STEP) * STEP)
const prefersReducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

interface TooltipProps {
  active?: boolean
  payload?: { payload: RevenuePoint }[]
}

function RevenueTooltip({ active, payload }: TooltipProps) {
  const point = payload?.[0]?.payload
  if (!active || !point) return null
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-lg">
      <p className="text-[10px] font-medium text-muted-foreground">{point.label}</p>
      <p className="text-sm font-semibold tabular-nums">{formatCurrency(point.value)}</p>
    </div>
  )
}

/** Figma: Chart / Revenue trend. Hover a bar for the day's amount; recent days are lime, older days pale. */
export function RevenueChart({ title = "Revenue overview", subtitle, total, change, points, highlightLast = 3 }: Props) {
  const top = niceCeil(Math.max(0, ...points.map((p) => p.value)))
  const ticks = Array.from({ length: top / STEP + 1 }, (_, i) => i * STEP)

  return (
    <Card className="gap-4 p-5">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-base font-semibold">{title}</h3>
          <p className="text-[11px] text-muted-foreground">{subtitle}</p>
        </div>
        <Badge variant="neutral" className="h-[25px] text-[10px]">
          This month
        </Badge>
      </div>
      <div className="flex items-baseline gap-4">
        <span className="text-[30px] leading-9 font-semibold">{total}</span>
        {change && <span className="text-xs font-semibold text-success">{change}</span>}
      </div>

      <ChartContainer
        config={config}
        role="img"
        aria-label={`${title}: ${total}`}
        // The focus ring only shows for keyboard users, never on click.
        className="aspect-auto h-[150px] w-full justify-start [&_.recharts-surface]:outline-none [&_.recharts-surface:focus-visible]:outline-2 [&_.recharts-surface:focus-visible]:outline-ring"
      >
        <BarChart data={points} margin={{ top: 8, right: 4, bottom: 0, left: 0 }} barCategoryGap="22%">
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} interval={2} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
          <YAxis
            width={36}
            tickLine={false}
            axisLine={false}
            domain={[0, top]}
            ticks={ticks}
            tick={{ fontSize: 9, fill: "var(--muted-foreground)" }}
            tickFormatter={(v: number) => `$${v / 1000}k`}
          />
          <ChartTooltip cursor={{ fill: "var(--muted)", radius: 6 }} content={<RevenueTooltip />} />
          <Bar
            dataKey="value"
            radius={4}
            maxBarSize={22}
            activeBar={{ fill: "var(--primary)" }}
            isAnimationActive={!prefersReducedMotion()}
            animationDuration={700}
            animationEasing="ease-out"
          >
            {points.map((p, i) => (
              <Cell key={p.label} fill={i >= points.length - highlightLast ? "var(--primary)" : "var(--success-muted)"} />
            ))}
          </Bar>
        </BarChart>
      </ChartContainer>
    </Card>
  )
}
