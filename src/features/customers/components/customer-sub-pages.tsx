import { Link } from "react-router-dom"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ErrorState } from "@/components/shared/error-state"
import { BusinessClock } from "@/components/shared/business-clock"
import { PageHeader } from "@/components/shared/page-header"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { formatCurrency } from "@/utils/format"
import { useCustomers } from "../api/get-customers"
import { relationshipLabels, type Relationship } from "../types"
import { CustomerTabs } from "./customer-tabs"

/** Both tabs are derived from the first page of customers returned by the API. */
function useAll() {
  return useCustomers({ page: 1, pageSize: 100 })
}

export function CustomerPropertiesPage() {
  const [timezone, setTimezone] = useBusinessTimezone()
  const { data, isLoading, error, refetch } = useAll()
  const rows = (data?.data ?? []).flatMap((c) => c.properties.map((p) => ({ ...p, customer: c })))
  return (
    <>
      <PageHeader title="Customers" description="Every relationship, in one place." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <CustomerTabs active="/customers/properties" />
      {error ? (
        <ErrorState title="We couldn’t load properties" description="Check your connection and try again." details={error.message} onRetry={() => void refetch()} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {isLoading ? [0, 1, 2].map((i) => <Skeleton key={i} className="h-24" />) : rows.map((p) => (
            <Card key={p.id} className="gap-1 p-5">
              <p className="text-sm font-semibold">{p.address}</p>
              <p className="text-xs text-muted-foreground">{p.city}</p>
              <Link to={`/customers/${p.customer.id}`} className="mt-2 cursor-pointer text-xs text-success hover:underline">
                {p.customer.name} →
              </Link>
            </Card>
          ))}
        </div>
      )}
    </>
  )
}

export function CustomerInsightsPage() {
  const [timezone, setTimezone] = useBusinessTimezone()
  const { data, isLoading, error, refetch } = useAll()
  const list = data?.data ?? []
  const total = Math.max(1, list.length)
  const byRel = (Object.keys(relationshipLabels) as Relationship[]).map((r) => ({
    r,
    count: list.filter((c) => c.relationship === r).length,
    value: list.filter((c) => c.relationship === r).reduce((n, c) => n + c.lifetimeValue, 0),
  }))
  const top = [...list].sort((a, b) => b.lifetimeValue - a.lifetimeValue).slice(0, 5)
  const lifetime = list.reduce((n, c) => n + c.lifetimeValue, 0)
  const paying = list.filter((c) => c.lifetimeValue > 0)
  const byService = [...new Set(list.map((c) => c.service))]
    .map((name) => ({ name, value: list.filter((c) => c.service === name).reduce((n, c) => n + c.lifetimeValue, 0), count: list.filter((c) => c.service === name).length }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)
  const maxService = Math.max(1, ...byService.map((x) => x.value))
  const kpis = [
    ["Customers", String(list.length), "In your directory"],
    ["Lifetime value", formatCurrency(lifetime), "Across all customers"],
    ["Average per customer", formatCurrency(paying.length ? Math.round(lifetime / paying.length) : 0), `${paying.length} paying customers`],
    ["Repeat rate", `${Math.round((byRel.find((x) => x.r === "repeat")!.count / total) * 100)}%`, "Customers who came back"],
  ]
  return (
    <>
      <PageHeader title="Customers" description="Every relationship, in one place." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <CustomerTabs active="/customers/insights" />
      {error ? (
        <ErrorState title="We couldn’t load insights" description="Check your connection and try again." details={error.message} onRetry={() => void refetch()} />
      ) : isLoading ? (
        <Skeleton className="h-64" />
      ) : (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {kpis.map(([k, v, d]) => (
              <Card key={k} className="gap-0 p-5">
                <p className="text-xs font-medium text-muted-foreground">{k}</p>
                <p className="mt-2 text-[29px] leading-9 font-semibold tracking-tight">{v}</p>
                <p className="mt-2 text-[11px] font-medium text-success">{d}</p>
              </Card>
            ))}
          </div>
          <div className="grid items-stretch gap-5 xl:grid-cols-3">
            <Card className="gap-0 p-6">
              <h3 className="text-lg font-semibold">Relationships</h3>
              <ul className="mt-5 space-y-5">
                {byRel.map((x) => (
                  <li key={x.r}>
                    <div className="flex items-baseline justify-between text-xs"><span className="font-medium">{relationshipLabels[x.r]}</span><span className="text-muted-foreground tabular-nums">{x.count} · {formatCurrency(x.value)}</span></div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${(x.count / total) * 100}%` }} /></div>
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="gap-0 p-6">
              <h3 className="text-lg font-semibold">Top customers</h3>
              <p className="mt-1 text-[11px] text-muted-foreground">By lifetime value</p>
              <ol className="mt-4 divide-y divide-border">
                {top.map((c, i) => (
                  <li key={c.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-[10px] font-semibold">{i + 1}</span>
                    <Link to={`/customers/${c.id}`} className="min-w-0 flex-1 cursor-pointer outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"><span className="block truncate text-xs font-semibold">{c.name}</span><span className="block truncate text-[10px] text-muted-foreground">{c.service}</span></Link>
                    <span className="text-xs font-semibold tabular-nums">{formatCurrency(c.lifetimeValue)}</span>
                  </li>
                ))}
              </ol>
            </Card>
            <Card className="gap-0 p-6">
              <h3 className="text-lg font-semibold">Value by service</h3>
              <ul className="mt-5 space-y-5">
                {byService.map((x) => (
                  <li key={x.name}>
                    <div className="flex items-baseline justify-between text-xs"><span className="font-medium">{x.name}</span><span className="text-muted-foreground tabular-nums">{x.count} · {formatCurrency(x.value)}</span></div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-success" style={{ width: `${(x.value / maxService) * 100}%` }} /></div>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      )}
    </>
  )
}
