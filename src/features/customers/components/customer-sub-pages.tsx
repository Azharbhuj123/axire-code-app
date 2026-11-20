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
  const byRel = (Object.keys(relationshipLabels) as Relationship[]).map((r) => ({
    r,
    count: list.filter((c) => c.relationship === r).length,
    value: list.filter((c) => c.relationship === r).reduce((n, c) => n + c.lifetimeValue, 0),
  }))
  const top = [...list].sort((a, b) => b.lifetimeValue - a.lifetimeValue).slice(0, 5)
  return (
    <>
      <PageHeader title="Customers" description="Every relationship, in one place." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <CustomerTabs active="/customers/insights" />
      {error ? (
        <ErrorState title="We couldn’t load insights" description="Check your connection and try again." details={error.message} onRetry={() => void refetch()} />
      ) : isLoading ? (
        <Skeleton className="h-64" />
      ) : (
        <div className="grid gap-6 xl:grid-cols-2">
          <Card className="gap-0 p-6">
            <h3 className="text-lg font-semibold">Relationships</h3>
            <ul className="mt-5 divide-y divide-border">
              {byRel.map((x) => (
                <li key={x.r} className="flex justify-between py-3 text-xs first:pt-0 last:pb-0">
                  <span className="font-medium">{relationshipLabels[x.r]}</span>
                  <span className="text-muted-foreground">{x.count} · {formatCurrency(x.value)}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="gap-0 p-6">
            <h3 className="text-lg font-semibold">Top customers by lifetime value</h3>
            <ul className="mt-5 divide-y divide-border">
              {top.map((c) => (
                <li key={c.id} className="flex justify-between py-3 text-xs first:pt-0 last:pb-0">
                  <Link to={`/customers/${c.id}`} className="cursor-pointer font-medium hover:underline">{c.name}</Link>
                  <span className="tabular-nums">{formatCurrency(c.lifetimeValue)}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}
    </>
  )
}
