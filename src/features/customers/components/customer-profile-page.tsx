import { Link, useNavigate, useParams } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { BusinessClock } from "@/components/shared/business-clock"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { ApiError } from "@/services/api/client"
import { formatCurrency } from "@/utils/format"
import { useCustomer } from "../api/get-customers"
import { relationshipLabels } from "../types"

const monthYear = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" })

export default function CustomerProfilePage() {
  const { customerId } = useParams()
  const navigate = useNavigate()
  const [timezone, setTimezone] = useBusinessTimezone()
  const { data: c, isLoading, error, refetch } = useCustomer(customerId)
  const notFound = error instanceof ApiError && error.status === 404

  return (
    <>
      <PageHeader title="Customer profile" description="Every relationship, in one place." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Button variant="secondary" className="w-[150px]" nativeButton={false} render={<Link to="/customers" />}>
          ← Customers
        </Button>
        <Button className="ml-auto w-[150px]" nativeButton={false} render={<Link to="/quotations" />}>
          New quotation
        </Button>
      </div>

      {error ? (
        <ErrorState
          title={notFound ? "We couldn’t find that customer" : "We couldn’t load this customer"}
          description={notFound ? "They may have been removed, or the link is wrong." : "Check your connection and try again."}
          details={error.message}
          onRetry={notFound ? () => navigate("/customers") : () => void refetch()}
        />
      ) : isLoading || !c ? (
        <div className="space-y-6">
          <Skeleton className="h-28 w-full" />
          <div className="grid gap-6 xl:grid-cols-2">
            <Skeleton className="h-72" />
            <Skeleton className="h-72" />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <Card className="gap-0 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-[28px] leading-9 font-semibold tracking-tight">{c.name}</h2>
                <p className="mt-2 text-xs text-muted-foreground">
                  {c.email} · {c.phone}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">Customer since {monthYear.format(new Date(c.customerSince))}</p>
              </div>
              <div className="flex flex-col items-start gap-3 lg:items-end">
                <Badge variant={c.relationship === "payment_due" ? "warning" : "success"} className="h-[25px] text-[10px]">
                  {relationshipLabels[c.relationship]}
                </Badge>
                <p className="text-xs font-medium">
                  {formatCurrency(c.lifetimeValue)} lifetime value · {c.completedJobs} completed {c.completedJobs === 1 ? "job" : "jobs"}
                </p>
              </div>
            </div>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ["Lifetime value", formatCurrency(c.lifetimeValue), "Across all jobs"],
              ["Completed jobs", String(c.completedJobs), c.completedJobs ? "Delivered for this customer" : "No jobs yet"],
              ["Average job", c.completedJobs ? formatCurrency(Math.round(c.lifetimeValue / c.completedJobs)) : "—", "Per completed job"],
              ["Last activity", c.lastActivity, c.service],
            ].map(([k, v, d]) => (
              <Card key={k} className="gap-0 p-5">
                <p className="text-xs font-medium text-muted-foreground">{k}</p>
                <p className="mt-2 truncate text-[26px] leading-8 font-semibold tracking-tight">{v}</p>
                <p className="mt-1.5 truncate text-[11px] text-muted-foreground">{d}</p>
              </Card>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" size="sm" nativeButton={false} render={<a href={`tel:${c.phone.replace(/[^\d+]/g, "")}`} />}>Call {c.name.split(" ")[0]}</Button>
            <Button variant="secondary" size="sm" nativeButton={false} render={<a href={`mailto:${c.email}`} />}>Send email</Button>
            <Button variant="secondary" size="sm" nativeButton={false} render={<Link to="/calendar" />}>Book appointment</Button>
            <Button variant="secondary" size="sm" nativeButton={false} render={<Link to="/invoices" />}>View invoices</Button>
          </div>

          <div className="grid items-start gap-6 xl:grid-cols-2">
            <div className="space-y-6">
              <Card className="gap-0 p-6">
                <h3 className="text-lg font-semibold">Properties & contact</h3>
                <ul className="mt-5 space-y-4">
                  {c.properties.map((p) => (
                    <li key={p.id} className="rounded-xl bg-muted p-4">
                      <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">{p.primary ? "Primary property" : "Second property"}</p>
                      <p className="mt-1.5 text-sm font-semibold">{p.address}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{p.city}</p>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card className="gap-0 p-6">
                <h3 className="text-lg font-semibold">Jobs, documents & payments</h3>
                {c.jobs.length === 0 ? (
                  <p className="mt-4 text-xs text-muted-foreground">No jobs yet.</p>
                ) : (
                  <ul className="mt-5 divide-y divide-border">
                    {c.jobs.map((j) => (
                      <li key={j.id} className="flex items-start justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
                        <div>
                          <p className="text-xs font-semibold">{j.title}</p>
                          <p className="mt-1 text-[10px] text-muted-foreground">{j.detail}</p>
                        </div>
                        <span className="text-xs font-semibold tabular-nums">{formatCurrency(j.amount)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="gap-0 p-6">
                <h3 className="text-lg font-semibold">One continuous conversation</h3>
                <ol className="mt-5 space-y-4">
                  {c.timeline.map((t, i) => (
                    <li key={i} className="grid grid-cols-[8rem_1fr] gap-4">
                      <span className="text-[10px] font-medium text-muted-foreground">{t.at}</span>
                      <span className="text-xs">{t.title}</span>
                    </li>
                  ))}
                </ol>
              </Card>

              <Card className="gap-0 p-6">
                <h3 className="text-lg font-semibold">Good to know</h3>
                <p className="mt-4 text-xs leading-5 text-muted-foreground">{c.notes}</p>
                {c.review && (
                  <>
                    <Badge variant="success" className="mt-5 h-[25px] w-fit text-[10px]">
                      {c.review.label}
                    </Badge>
                    <p className="mt-3 text-xs italic">“{c.review.quote}”</p>
                  </>
                )}
                <Button variant="secondary" className="mt-5 w-[170px]" nativeButton={false} render={<Link to="/conversations" />}>
                  Request feedback
                </Button>
              </Card>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
