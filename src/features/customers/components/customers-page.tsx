import { useMemo, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { createColumnHelper, type PaginationState } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { DataTable } from "@/components/data-table/data-table"
import type { dataTableFeatures } from "@/components/data-table/features"
import { Dropdown } from "@/components/forms/dropdown"
import { BusinessClock } from "@/components/shared/business-clock"
import { Icon } from "@/components/shared/icon"
import { PageHeader } from "@/components/shared/page-header"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { formatCurrency } from "@/utils/format"
import { useCustomers } from "../api/get-customers"
import { relationshipLabels, type Customer, type Relationship } from "../types"
import { AddCustomerDialog } from "./add-customer-dialog"
import { CustomerTabs } from "./customer-tabs"

const PAGE_SIZE = 8
const noop = () => {}
const helper = createColumnHelper<typeof dataTableFeatures, Customer>()

const relationshipTone: Record<Relationship, "success" | "warning" | "neutral" | "destructive"> = { new: "neutral", active: "success", repeat: "success", payment_due: "warning" }
const sinceFormat = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" })

const columns = helper.columns([
  helper.display({
    id: "customer",
    header: "Customer",
    cell: ({ row }) => (
      <div>
        <p className="text-xs font-semibold">{row.original.name}</p>
        <p className="mt-0.5 text-[10px] text-muted-foreground">Customer since {sinceFormat.format(new Date(row.original.customerSince))}</p>
      </div>
    ),
  }),
  helper.display({
    id: "contact",
    header: "Contact",
    cell: ({ row }) => (
      <div>
        <p className="text-xs">{row.original.email}</p>
        <p className="mt-0.5 text-[10px] text-muted-foreground">{row.original.phone}</p>
      </div>
    ),
  }),
  helper.display({
    id: "addresses",
    header: "Service addresses",
    cell: ({ row }) => {
      const [first, ...rest] = row.original.properties
      if (!first) return <span className="text-xs text-muted-foreground">—</span>
      return rest.length === 0 ? (
        <div>
          <p className="text-xs font-medium text-success">{first.address}</p>
          <p className="mt-0.5 text-[10px] text-muted-foreground">{first.city}</p>
        </div>
      ) : (
        <div>
          <p className="text-xs font-medium text-success">{row.original.properties.length} properties</p>
          <p className="mt-0.5 text-[10px] text-muted-foreground">{first.city}</p>
        </div>
      )
    },
  }),
  helper.display({
    id: "relationship",
    header: "Relationship",
    cell: ({ row }) => (
      <Badge variant={relationshipTone[row.original.relationship]} className="h-[22px] text-[10px]">
        {relationshipLabels[row.original.relationship]}
      </Badge>
    ),
  }),
  helper.display({ id: "ltv", header: "Lifetime value", cell: ({ row }) => <span className="text-xs font-semibold tabular-nums">{formatCurrency(row.original.lifetimeValue)}</span> }),
  helper.display({ id: "last", header: "Last activity", cell: ({ row }) => <span className="text-xs">{row.original.lastActivity}</span> }),
])

export default function CustomersPage() {
  const navigate = useNavigate()
  const [timezone, setTimezone] = useBusinessTimezone()
  const [params, setParams] = useSearchParams()
  const [adding, setAdding] = useState(false)
  const rawSearch = params.get("q") ?? ""
  const search = useDebouncedValue(rawSearch)
  const service = params.get("service") ?? "all"
  const page = Math.max(1, Number(params.get("page")) || 1)

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "") next.delete(k)
      else next.set(k, v)
    }
    if (!("page" in patch)) next.delete("page")
    setParams(next, { replace: true })
  }

  const { data, isLoading, isFetching, error, refetch } = useCustomers({ page, pageSize: PAGE_SIZE, search: search || undefined, service: service === "all" ? undefined : service })
  const pagination: PaginationState = { pageIndex: page - 1, pageSize: PAGE_SIZE }
  const s = data?.summary
  const serviceOptions = useMemo(() => [{ value: "all", label: "All services" }, ...(data?.services ?? []).map((x) => ({ value: x, label: x }))], [data?.services])

  const stats = s
    ? [
        { value: String(s.totalCustomers), label: "Total customers" },
        { value: String(s.repeatCustomers), label: "Repeat customers" },
        { value: formatCurrency(s.averageLifetimeValue), label: "Average lifetime value" },
        { value: `${s.satisfaction} / 5`, label: "Customer satisfaction" },
      ]
    : []

  return (
    <>
      <PageHeader title="Customers" description="Every relationship, in one place." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <CustomerTabs active="/customers" />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <label className="relative block w-full sm:w-[420px]">
          <span className="sr-only">Search customer, address or email</span>
          <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" />
          <input
            type="search"
            value={rawSearch}
            onChange={(e) => set({ q: e.target.value })}
            placeholder="Search customer, address or email"
            className="h-10 w-full rounded-lg border border-border bg-card pr-3 pl-10 text-xs outline-none placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:ring-1 focus-visible:ring-foreground"
          />
        </label>
        <div className="w-[170px]">
          <Dropdown aria-label="Filter by service" value={service} onChange={(v) => set({ service: v === "all" ? null : v })} options={serviceOptions} />
        </div>
        <Button className="ml-auto w-[150px]" onClick={() => setAdding(true)}>
          Add customer
        </Button>
      </div>

      <div className="space-y-6">
        <Card className="grid grid-cols-2 gap-x-8 gap-y-4 p-6 lg:grid-cols-4">
          {isLoading || !s
            ? [0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)
            : stats.map((x) => (
                <div key={x.label}>
                  <p className="text-[26px] leading-8 font-semibold">{x.value}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{x.label}</p>
                </div>
              ))}
        </Card>
        <DataTable
          columns={columns}
          data={data?.data}
          rowCount={data?.total}
          itemLabel="customers"
          getRowId={(c) => c.id}
          onRowClick={(c) => navigate(`/customers/${c.id}`)}
          pagination={pagination}
          sorting={[]}
          rowSelection={{}}
          onPaginationChange={(u) => set({ page: String((typeof u === "function" ? u(pagination) : u).pageIndex + 1) })}
          onSortingChange={noop}
          onRowSelectionChange={noop}
          isLoading={isLoading}
          isFetching={isFetching}
          error={error}
          onRetry={() => void refetch()}
          emptyTitle="No customers match your search"
          emptyDescription="Try a different name, address, email or service."
        />
      </div>
      <AddCustomerDialog open={adding} onOpenChange={setAdding} />
    </>
  )
}
