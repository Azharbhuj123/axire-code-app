import { useMemo, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Dropdown } from "@/components/forms/dropdown"
import { pageTabBarClass, pageTabClass } from "@/components/layouts/page-tab-styles"
import { BusinessClock } from "@/components/shared/business-clock"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Icon } from "@/components/shared/icon"
import { PageHeader } from "@/components/shared/page-header"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { cn } from "@/lib/utils"
import { formatCurrency } from "@/utils/format"
import { useQuotes } from "../api/get-quotes"
import { quoteStatusLabels, quoteTabs, quoteTotals, type Quote, type QuoteStatus } from "../types"
import { QuoteDocument } from "./quote-document"

const tone: Record<QuoteStatus, "success" | "warning" | "neutral" | "destructive"> = { draft: "neutral", sent: "warning", viewed: "warning", accepted: "success", negotiation: "warning", rejected: "destructive", expired: "neutral" }
const ranges = [
  { value: "all", label: "All time" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
]

function updated(iso: string) {
  const d = new Date(iso)
  const days = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(iso).setHours(0, 0, 0, 0)) / 86_400_000)
  if (days <= 0) return "Today"
  if (days === 1) return "Yesterday"
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(d)
}

function Summary({ label, value, detail, loading }: { label: string; value: string; detail: string; loading: boolean }) {
  return (
    <Card data-stat className="gap-0 p-5">
      <div><p className="text-xs font-medium text-muted-foreground">{label}</p></div>
      {loading ? <Skeleton className="mt-3 h-9 w-24" /> : <p className="mt-2 text-[29px] leading-9 font-semibold tracking-tight">{value}</p>}
      <p className="mt-2 text-[11px] font-medium text-success">{detail}</p>
    </Card>
  )
}

export default function QuotationsPage() {
  const [timezone, setTimezone] = useBusinessTimezone()
  const [params, setParams] = useSearchParams()
  const status = params.get("status") ?? "all"
  const q = params.get("q") ?? ""
  const range = params.get("range") ?? "all"
  const picked = params.get("quote")
  const { data, isLoading, error, refetch } = useQuotes()
  const [now] = useState(() => Date.now())

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "" || v === "all") next.delete(k)
      else next.set(k, v)
    }
    setParams(next, { replace: true })
  }

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const cutoff = range === "all" ? 0 : now - Number(range) * 86_400_000
    return (data?.data ?? []).filter(
      (x: Quote) =>
        (status === "all" || x.status === status) &&
        new Date(x.updatedAt).getTime() >= cutoff &&
        (!needle || x.customerName.toLowerCase().includes(needle) || x.number.toLowerCase().includes(needle) || x.project.toLowerCase().includes(needle)),
    )
  }, [data, status, q, range, now])

  const selected = rows.find((x) => x.id === picked) ?? rows[0]
  const s = data?.summary

  return (
    <>
      <PageHeader title="Quotations" description="Win the work, with a better proposal." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <nav aria-label="Quotation status" className={pageTabBarClass}>
        {quoteTabs.map((t) => (
          <button key={t.value} type="button" aria-current={status === t.value ? "page" : undefined} className={pageTabClass(status === t.value)} onClick={() => set({ status: t.value })}>
            {t.label}
          </button>
        ))}
      </nav>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <label className="relative block w-full sm:w-[350px]">
          <span className="sr-only">Search quotations</span>
          <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => set({ q: e.target.value })}
            placeholder="Search quotations"
            className="h-10 w-full rounded-lg border border-border bg-card pr-3 pl-10 text-xs outline-none placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:ring-1 focus-visible:ring-foreground"
          />
        </label>
        <div className="w-[160px]">
          <Dropdown aria-label="Date range" value={range} onChange={(v) => set({ range: v })} options={ranges} />
        </div>
        <Button className="ml-auto w-[150px]" nativeButton={false} render={<Link to="/quotations/new" />}>
          Quote builder
        </Button>
      </div>

      {error ? (
        <ErrorState title="We couldn’t load quotations" description="Check your connection and try again." details={error.message} onRetry={() => void refetch()} />
      ) : (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Summary loading={isLoading} label="All quotations" value={String(s?.total ?? 0)} detail={`${s?.pending ?? 0} pending · ${formatCurrency(s?.pendingValue ?? 0)}`} />
            <Summary loading={isLoading} label="Accepted value" value={formatCurrency(s?.acceptedValue ?? 0)} detail={`${s?.acceptanceRate ?? 0}% acceptance rate`} />
            <Summary loading={isLoading} label="Awaiting response" value={String(s?.awaiting ?? 0)} detail={`${s?.viewedRecently ?? 0} viewed recently`} />
            <Summary loading={isLoading} label="Draft quotations" value={String(s?.drafts ?? 0)} detail="Ready for your review" />
          </div>

          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
            <Card className="gap-0 p-5">
              <h3 className="text-[17px] font-semibold">Recent quotations</h3>
              {isLoading ? (
                <Skeleton className="mt-5 h-64" />
              ) : rows.length === 0 ? (
                <EmptyState title="No quotations match" description="Try another status, date range or search." />
              ) : (
                <div className="mt-4 overflow-x-auto">
                  <div className="md:min-w-[520px]">
                    <div className="grid grid-cols-[minmax(0,1.6fr)_90px_110px_90px] gap-3 px-3 pb-2 max-md:hidden text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                      <span>Customer / Quotation</span>
                      <span>Amount</span>
                      <span>Status</span>
                      <span>Updated</span>
                    </div>
                    <ul>
                      {rows.map((x) => (
                        <li key={x.id}>
                          <button
                            type="button"
                            aria-pressed={selected?.id === x.id}
                            onClick={() => set({ quote: x.id })}
                            className={cn("grid w-full cursor-pointer grid-cols-[minmax(0,1.6fr)_90px_110px_90px] items-center gap-3 rounded-lg border-t max-md:mb-3 max-md:grid-cols-[minmax(0,1fr)_auto] max-md:gap-x-3 max-md:gap-y-1 max-md:rounded-[18px] max-md:border max-md:bg-card max-md:px-4 max-md:py-3 border-border px-3 py-3.5 text-left outline-none first:border-t-0 hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring", selected?.id === x.id && "bg-accent/60")}
                          >
                            <span className="min-w-0">
                              <span className="block truncate text-xs font-semibold">{x.customerName}</span>
                              <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">
                                {x.number} · {x.project}
                              </span>
                            </span>
                            <span className="text-xs font-semibold tabular-nums max-md:col-start-2 max-md:row-start-1 max-md:justify-self-end max-md:text-[15px]">{formatCurrency(quoteTotals(x).total)}</span>
                            <Badge variant={tone[x.status]} className="h-[25px] w-fit text-[10px] max-md:col-start-2 max-md:row-start-2 max-md:justify-self-end">
                              {quoteStatusLabels[x.status]}
                            </Badge>
                            <span className="text-[11px] text-muted-foreground max-md:hidden">{updated(x.updatedAt)}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </Card>

            <Card className="gap-0 p-5">
              <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Document preview</p>
              {selected ? (
                <>
                  <div className="mt-4">
                    <QuoteDocument quote={selected} />
                  </div>
                  <Button className="mt-5 w-[170px]" nativeButton={false} render={<Link to={selected.status === "draft" ? `/quotations/${selected.id}/edit` : "/quotations/new"} />}>
                    {selected.status === "draft" ? "Continue in builder" : "Quote builder"}
                  </Button>
                </>
              ) : (
                <p className="mt-4 text-xs text-muted-foreground">Select a quotation to preview it.</p>
              )}
            </Card>
          </div>
        </div>
      )}
    </>
  )
}
