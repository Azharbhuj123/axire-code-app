import { useSearchParams } from "react-router-dom"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { Dropdown } from "@/components/forms/dropdown"
import { pageTabBarClass, pageTabClass } from "@/components/layouts/page-tab-styles"
import { BusinessClock } from "@/components/shared/business-clock"
import { ErrorState } from "@/components/shared/error-state"
import { Icon } from "@/components/shared/icon"
import { PageHeader } from "@/components/shared/page-header"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { formatCurrency } from "@/utils/format"
import { useAnalytics } from "../api/get-analytics"
import { rangeOptions, reports, type AnalyticsData, type AnalyticsRange, type ReportDef } from "../types"

const tabs = [
  { value: "performance", label: "Performance" },
  { value: "ai", label: "AI performance" },
  { value: "reports", label: "Reports" },
] as const
const config = { current: { label: "This period", color: "var(--primary)" }, previous: { label: "Previous period", color: "var(--success-muted)" } } satisfies ChartConfig
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

function Kpi({ label, value, delta, suffix = "%" }: { label: string; value: string; delta: number; suffix?: string }) {
  return (
    <Card className="gap-0 p-5">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-2 text-[32px] leading-10 font-semibold tracking-tight">{value}</p>
      <p className="mt-2 text-[11px] text-muted-foreground"><span className="font-semibold text-success">↑ {delta}{suffix}</span> vs previous period</p>
    </Card>
  )
}

function Meter({ title, value, caption, detail, percent }: { title: string; value: string; caption: string; detail: string; percent: number }) {
  return (
    <Card className="gap-0 p-5">
      <h3 className="text-[15px] font-semibold">{title}</h3>
      <p className="mt-3 text-[38px] leading-[44px] font-semibold tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{caption}</p>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label={title} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}><div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${Math.min(100, percent)}%` }} /></div>
      <p className="mt-3 text-[11px] text-muted-foreground">{detail}</p>
    </Card>
  )
}

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0)

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }))
  const a = document.createElement("a")
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

function exportReport(r: ReportDef, d: AnalyticsData) {
  if (!r.csv) return toast.add({ title: `${r.name}`, description: "PDF preview prepared — demo only, no file is downloaded." })
  const rows: (string | number)[][] =
    r.id === "cash" ? [["Metric", "Value"], ["Collected revenue", d.kpis.revenue], ["Outstanding", d.outstanding]] : [["Day", "This period", "Previous period"], ...d.series.map((s) => [s.label, s.current, s.previous])]
  download(`${r.id}-report.csv`, rows.map((row) => row.join(",")).join("\n"))
  toast.add({ title: "Report exported.", description: `${r.name} · CSV` })
}

export default function AnalyticsPage() {
  const [timezone, setTimezone] = useBusinessTimezone()
  const [params, setParams] = useSearchParams()
  const tab = params.get("tab") ?? "performance"
  const range = (rangeOptions.some((o) => o.value === params.get("range")) ? params.get("range") : "month") as AnalyticsRange
  const compare = params.get("compare") === "1"
  const { data, isLoading, error, refetch } = useAnalytics(range)
  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "") next.delete(k)
      else next.set(k, v)
    }
    setParams(next, { replace: true })
  }
  const max = Math.max(1, ...(data?.series ?? []).flatMap((s) => [s.current, s.previous]))
  const top = Math.ceil(max / 5000) * 5000
  const totalLeads = Math.max(1, (data?.sources ?? []).reduce((n, x) => n + x.leads, 0))
  const maxLeads = Math.max(1, ...(data?.sources ?? []).map((s) => s.leads))

  return (
    <>
      <PageHeader title="Analytics & reports" description="Know what’s moving your business forward." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <nav aria-label="Analytics views" className={pageTabBarClass}>
        {tabs.map((t) => (
          <button key={t.value} type="button" aria-current={tab === t.value ? "page" : undefined} className={pageTabClass(tab === t.value)} onClick={() => set({ tab: t.value === "performance" ? null : t.value })}>{t.label}</button>
        ))}
      </nav>

      {error ? (
        <ErrorState title="We couldn’t load analytics" description="Check your connection and try again." details={error.message} onRetry={() => void refetch()} />
      ) : isLoading || !data ? (
        <Skeleton className="h-[600px]" />
      ) : tab === "reports" ? (
        <div className="space-y-5">
          <div className="rounded-2xl bg-inverse px-6 py-6 text-inverse-foreground">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <h2 className="text-[26px] leading-8 font-semibold">Reports</h2>
                <p className="mt-3 text-xs text-inverse-foreground/80">Evergreen Home Services · Sample operational data · No external actions are performed</p>
              </div>
              <dl className="flex flex-wrap gap-x-10 gap-y-3">
                {[["Reports ready", String(reports.length)], ["Scheduled", "2"], ["Period", "Nov 1–20"]].map(([k, v]) => (
                  <div key={k}><dd className="text-2xl leading-7 font-semibold">{v}</dd><dt className="mt-1 text-[10px] text-inverse-foreground/70">{k}</dt></div>
                ))}
              </dl>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {reports.map((r) => (
              <Card key={r.id} className="gap-0 p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-accent text-success"><Icon name="document" size={20} /></span>
                  <Badge variant="success" className="h-[22px] text-[10px]">Ready</Badge>
                </div>
                <h3 className="mt-4 text-[15px] font-semibold">{r.name}</h3>
                <p className="mt-1.5 text-xs leading-5 text-muted-foreground">{r.description}</p>
                <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-muted p-4 text-xs">
                  <div><dt className="text-[10px] text-muted-foreground">Date range</dt><dd className="mt-1 font-medium">{r.range}</dd></div>
                  <div><dt className="text-[10px] text-muted-foreground">Includes</dt><dd className="mt-1 font-medium">{r.includes}</dd></div>
                  <div><dt className="text-[10px] text-muted-foreground">Length</dt><dd className="mt-1 font-medium">{r.pages}</dd></div>
                  <div><dt className="text-[10px] text-muted-foreground">Generated</dt><dd className="mt-1 font-medium">{r.generated}</dd></div>
                </dl>
                <div className="mt-auto flex flex-wrap gap-2 pt-5">
                  {r.pdf && <Button variant="secondary" size="sm" onClick={() => exportReport({ ...r, csv: false }, data)}>Preview PDF</Button>}
                  {r.csv && <Button size="sm" onClick={() => exportReport({ ...r, csv: true }, data)}>Export CSV</Button>}
                </div>
              </Card>
            ))}
          </div>

          <Card className="gap-0 p-6">
            <h3 className="text-[17px] font-semibold">Scheduled delivery</h3>
            <p className="mt-1 text-xs text-muted-foreground">Reports are prepared automatically. Demo only — nothing is emailed.</p>
            <ul className="mt-4 divide-y divide-border text-xs">
              {[["Monthly business performance", "1st of every month · Alex Morgan"], ["Cash-flow overview", "Every Monday · Alex Morgan, Jamie Lee"]].map(([n, w]) => (
                <li key={n} className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"><span><span className="block font-semibold">{n}</span><span className="mt-0.5 block text-[10px] text-muted-foreground">{w}</span></span><Badge variant="neutral" className="h-[22px] text-[10px]">Scheduled</Badge></li>
              ))}
            </ul>
          </Card>
          <p className="text-[11px] text-muted-foreground">Demo data · Actions preview the linked workflow without changing external systems.</p>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="mr-auto text-xl font-semibold">{tab === "ai" ? "AI receptionist performance" : `${data.label} performance`}</h2>
            <div className="w-[160px]"><Dropdown aria-label="Date range" value={range} onChange={(v) => set({ range: v === "month" ? null : v })} options={rangeOptions} /></div>
            <Button variant="secondary" className="w-[170px]" aria-pressed={compare} onClick={() => set({ compare: compare ? null : "1" })}>{compare ? "Hide comparison" : "Compare analytics"}</Button>
            <Button className="w-[150px]" onClick={() => exportReport(reports[0], data)}>Export report</Button>
          </div>

          {tab === "performance" ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Kpi label="Collected revenue" value={formatCurrency(data.kpis.revenue)} delta={data.kpis.revenueDelta} />
                <Kpi label="Lead conversion" value={`${data.kpis.conversion}%`} delta={data.kpis.conversionDelta} suffix=" pts" />
                <Kpi label="Quote acceptance" value={`${data.kpis.acceptance}%`} delta={data.kpis.acceptanceDelta} suffix=" pts" />
                <Kpi label="Average project value" value={formatCurrency(data.kpis.avgProject)} delta={data.kpis.avgProjectDelta} />
              </div>
              <div className="grid items-stretch gap-5 xl:grid-cols-2">
                <Card className="gap-0 p-5">
                  <div className="flex items-start justify-between">
                    <div><h3 className="text-[15px] font-semibold">Revenue performance</h3><p className="mt-1 text-[11px] text-muted-foreground">Collected · USD</p></div>
                    {compare && <Badge variant="neutral" className="h-[22px] text-[10px]">vs previous period</Badge>}
                  </div>
                  <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-xs">
                    <div><dt className="text-[10px] text-muted-foreground">Total</dt><dd className="mt-0.5 font-semibold tabular-nums">{formatCurrency(data.series.reduce((n, p) => n + p.current, 0))}</dd></div>
                    <div><dt className="text-[10px] text-muted-foreground">Best day</dt><dd className="mt-0.5 font-semibold tabular-nums">{formatCurrency(Math.max(...data.series.map((p) => p.current)))}</dd></div>
                    <div><dt className="text-[10px] text-muted-foreground">Daily average</dt><dd className="mt-0.5 font-semibold tabular-nums">{formatCurrency(Math.round(data.series.reduce((n, p) => n + p.current, 0) / data.series.length))}</dd></div>
                  </dl>
                  <ChartContainer config={config} role="img" aria-label="Revenue performance" className="mt-4 aspect-auto h-[230px] w-full [&_.recharts-surface]:outline-none">
                    <BarChart data={data.series} margin={{ top: 8, right: 4, bottom: 0, left: 0 }} barGap={2}>
                      <CartesianGrid vertical={false} stroke="var(--border)" />
                      <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} interval={range === "7" ? 0 : 2} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                      <YAxis width={36} tickLine={false} axisLine={false} domain={[0, top]} tickCount={5} tick={{ fontSize: 9, fill: "var(--muted-foreground)" }} tickFormatter={(v: number) => `$${v / 1000}k`} />
                      <ChartTooltip cursor={{ fill: "var(--muted)" }} content={({ active, payload }) => active && payload?.[0] ? (
                        <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-lg">
                          <p className="text-[10px] font-medium text-muted-foreground">{(payload[0].payload as { label: string }).label}</p>
                          <p className="text-sm font-semibold tabular-nums">{formatCurrency((payload[0].payload as { current: number }).current)}</p>
                          {compare && <p className="text-[10px] text-muted-foreground">Previous {formatCurrency((payload[0].payload as { previous: number }).previous)}</p>}
                        </div>
                      ) : null} />
                      {compare && <Bar dataKey="previous" fill="var(--success-muted)" radius={3} maxBarSize={14} isAnimationActive={!reduced()} />}
                      <Bar dataKey="current" fill="var(--primary)" radius={3} maxBarSize={compare ? 14 : 22} isAnimationActive={!reduced()} />
                    </BarChart>
                  </ChartContainer>
                </Card>
                <Card className="gap-0 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div><h3 className="text-[15px] font-semibold">Where your next job comes from</h3><p className="mt-1 text-[11px] text-muted-foreground">{totalLeads} leads · share of total</p></div>
                    <Badge variant="success" className="h-[22px] text-[10px]">Top: {data.sources[0]?.name}</Badge>
                  </div>
                  <ul className="mt-6 space-y-5">
                    {data.sources.map((src, i) => (
                      <li key={src.name} className="grid grid-cols-[120px_minmax(0,1fr)_88px] items-center gap-3 text-xs">
                        <span className="font-medium">{src.name}</span>
                        <span className="h-2 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full" style={{ width: `${(src.leads / maxLeads) * 100}%`, background: i === 0 ? "var(--primary)" : "var(--success)" }} /></span>
                        <span className="text-right tabular-nums"><span className="font-semibold">{src.leads}</span> <span className="text-[11px] text-muted-foreground">· {Math.round((src.leads / totalLeads) * 100)}%</span></span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto grid grid-cols-2 gap-4 rounded-xl bg-muted p-4 text-xs">
                    <div><p className="text-[10px] text-muted-foreground">Cost per lead (ads)</p><p className="mt-1 font-semibold">$42</p></div>
                    <div><p className="text-[10px] text-muted-foreground">Best converting source</p><p className="mt-1 font-semibold">Referrals · 41%</p></div>
                  </div>
                </Card>
              </div>
              <div className="grid gap-4 lg:grid-cols-3">
                <Meter title="AI call performance" value={`${pct(data.ai.answered, data.ai.incoming)}%`} caption="Calls answered by AI" percent={pct(data.ai.answered, data.ai.incoming)} detail={`${data.ai.answered} answered / ${data.ai.incoming} incoming`} />
                <Meter title="Appointment conversion" value={`${pct(data.ai.booked, data.ai.qualified)}%`} caption="Qualified leads → booked visits" percent={pct(data.ai.booked, data.ai.qualified)} detail={`${data.ai.booked} appointments / ${data.ai.qualified} qualified leads`} />
                <Meter title="Job completion" value={`${pct(data.ai.onTime, data.ai.completed)}%`} caption="Jobs completed on time" percent={pct(data.ai.onTime, data.ai.completed)} detail={`${data.ai.onTime} of ${data.ai.completed} completed jobs`} />
              </div>
              <Card className="grid gap-0 p-0 sm:grid-cols-3 [&>div+div]:border-l [&>div]:border-border">
                {[
                  [`${data.retention}%`, "Customer retention", "Returning customers this quarter"],
                  [formatCurrency(data.outstanding), "Outstanding", "Across all unpaid invoices"],
                  [`${data.ai.hoursSaved} hrs`, "Saved by AI", "Calls, scheduling and follow-ups"],
                ].map(([v, k, d]) => (
                  <div key={k} className="px-6 py-5">
                    <p className="text-[26px] leading-8 font-semibold tracking-tight">{v}</p>
                    <p className="mt-1.5 text-xs font-semibold">{k}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{d}</p>
                  </div>
                ))}
              </Card>
            </>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Kpi label="Calls answered by AI" value={String(data.ai.answered)} delta={12} />
                <Kpi label="Visits booked" value={String(data.ai.booked)} delta={2} suffix=" more" />
                <Kpi label="Escalated to a human" value={String(data.ai.escalated)} delta={1} suffix=" fewer" />
                <Kpi label="Hours saved" value={String(data.ai.hoursSaved)} delta={9} suffix=" more" />
              </div>
              <div className="grid gap-4 lg:grid-cols-3">
                <Meter title="Answer rate" value={`${pct(data.ai.answered, data.ai.incoming)}%`} caption="Calls answered by AI" percent={pct(data.ai.answered, data.ai.incoming)} detail={`${data.ai.answered} answered / ${data.ai.incoming} incoming`} />
                <Meter title="Booking rate" value={`${pct(data.ai.booked, data.ai.qualified)}%`} caption="Qualified leads → booked visits" percent={pct(data.ai.booked, data.ai.qualified)} detail={`${data.ai.booked} booked / ${data.ai.qualified} qualified`} />
                <Meter title="Handled without a person" value={`${pct(data.ai.answered - data.ai.escalated, data.ai.answered)}%`} caption="Resolved by AI alone" percent={pct(data.ai.answered - data.ai.escalated, data.ai.answered)} detail={`${data.ai.escalated} escalated to your team`} />
              </div>

              <div className="grid items-stretch gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
                <Card className="gap-0 p-5">
                  <div className="flex items-start justify-between"><div><h3 className="text-[15px] font-semibold">Calls handled</h3><p className="mt-1 text-[11px] text-muted-foreground">Answered by AI vs. passed to your team</p></div></div>
                  <ChartContainer config={{ ai: { label: "Answered by AI", color: "var(--primary)" }, human: { label: "Escalated", color: "var(--warning)" } }} role="img" aria-label="Calls handled by day" className="mt-4 aspect-auto h-[220px] w-full [&_.recharts-surface]:outline-none">
                    <BarChart data={data.series.map((p, i) => ({ label: p.label, ai: Math.max(1, Math.round(p.current / 900)), human: i % 5 === 3 ? 1 : 0 }))} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
                      <CartesianGrid vertical={false} stroke="var(--border)" />
                      <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} interval={range === "7" ? 0 : 2} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
                      <YAxis width={28} tickLine={false} axisLine={false} allowDecimals={false} tick={{ fontSize: 9, fill: "var(--muted-foreground)" }} />
                      <ChartTooltip cursor={{ fill: "var(--muted)" }} content={({ active, payload }) => active && payload?.[0] ? (
                        <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-lg text-xs"><p className="text-[10px] text-muted-foreground">{(payload[0].payload as { label: string }).label}</p><p className="font-semibold">{(payload[0].payload as { ai: number }).ai} answered · {(payload[0].payload as { human: number }).human} escalated</p></div>
                      ) : null} />
                      <Bar dataKey="ai" stackId="c" fill="var(--primary)" radius={[0, 0, 3, 3]} maxBarSize={20} isAnimationActive={!reduced()} />
                      <Bar dataKey="human" stackId="c" fill="var(--warning)" radius={[3, 3, 0, 0]} maxBarSize={20} isAnimationActive={!reduced()} />
                    </BarChart>
                  </ChartContainer>
                </Card>
                <Card className="gap-0 p-5">
                  <h3 className="text-[15px] font-semibold">What callers ask about</h3>
                  <ul className="mt-5 space-y-4">
                    {[["Roof repair", 34], ["Storm damage", 22], ["Gutter issues", 18], ["Pricing & quotes", 14], ["Something else", 12]].map(([name, pctv]) => (
                      <li key={name} className="grid grid-cols-[120px_minmax(0,1fr)_36px] items-center gap-3 text-xs">
                        <span className="font-medium">{name}</span>
                        <span className="h-2 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary" style={{ width: `${pctv}%` }} /></span>
                        <span className="text-right text-muted-foreground tabular-nums">{pctv}%</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>
              <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
                <Card className="gap-0 p-5">
                  <h3 className="text-[15px] font-semibold">Call outcomes</h3>
                  <ul className="mt-4 divide-y divide-border text-xs">
                    {[
                      ["Visit booked", data.ai.booked],
                      ["Qualified, follow-up needed", Math.max(0, data.ai.qualified - data.ai.booked)],
                      ["Information only", Math.max(0, data.ai.answered - data.ai.qualified - data.ai.escalated)],
                      ["Passed to your team", data.ai.escalated],
                      ["Missed", Math.max(0, data.ai.incoming - data.ai.answered)],
                    ].map(([k, v]) => (
                      <li key={String(k)} className="flex justify-between py-2.5 first:pt-0 last:pb-0"><span>{k}</span><span className="font-semibold tabular-nums">{v}</span></li>
                    ))}
                  </ul>
                </Card>
                <Card className="grid gap-0 p-0 sm:grid-cols-3 [&>div+div]:border-l [&>div]:border-border">
                  {[["2m 48s", "Average call length", "Calm, unhurried conversations"], ["4.8 / 5", "Caller satisfaction", "From post-call ratings"], ["93%", "Resolved on first call", "No call-back needed"]].map(([v, k, d]) => (
                    <div key={k} className="flex flex-col justify-center px-6 py-6">
                      <p className="text-[26px] leading-8 font-semibold tracking-tight">{v}</p>
                      <p className="mt-1.5 text-xs font-semibold">{k}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{d}</p>
                    </div>
                  ))}
                </Card>
              </div>
            </>
          )}
        </div>
      )}
    </>
  )
}
