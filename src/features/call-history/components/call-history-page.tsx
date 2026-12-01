import { useNavigate } from "react-router-dom"
import { DataTable } from "@/components/data-table/data-table"
import { BusinessClock } from "@/components/shared/business-clock"
import { PageHeader } from "@/components/shared/page-header"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import type { PaginationState } from "@tanstack/react-table"
import { useCalls } from "../api/get-calls"
import type { CallsQuery } from "../types"
import { useCallFilters } from "../use-call-filters"
import { CallFilterBar } from "./call-filters"
import { useCallColumns } from "./call-columns"
import { CallStatusTabs } from "./call-status-tabs"
import { CallSummaryStrip } from "./call-summary-strip"

const PAGE_SIZE = 8
const noop = () => {}

export default function CallHistoryPage() {
  const navigate = useNavigate()
  const [timezone, setTimezone] = useBusinessTimezone()
  const { filters, update } = useCallFilters()
  // The URL updates on every keystroke; the request waits for a pause in typing.
  const search = useDebouncedValue(filters.search)

  const query: CallsQuery = { ...filters, search, pageSize: PAGE_SIZE }
  const { data, isLoading, isFetching, error, refetch } = useCalls(query)
  const columns = useCallColumns(timezone)

  const pagination: PaginationState = { pageIndex: filters.page - 1, pageSize: PAGE_SIZE }

  return (
    <>
      <PageHeader title="Call history" description="Every conversation, captured." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <CallStatusTabs active={filters.status} onSelect={(status) => update({ status })} />

      <div className="space-y-6">
        <CallFilterBar filters={filters} onChange={update} />
        <CallSummaryStrip summary={data?.summary} isLoading={isLoading} />
        <DataTable
          columns={columns}
          data={data?.data}
          rowCount={data?.total}
          itemLabel="calls"
          getRowId={(c) => c.id}
          onRowClick={(c) => navigate(`/call-history/${c.id}`)}
          pagination={pagination}
          sorting={[]}
          rowSelection={{}}
          onPaginationChange={(u) => {
            const next = typeof u === "function" ? u(pagination) : u
            update({ page: next.pageIndex + 1 })
          }}
          onSortingChange={noop}
          onRowSelectionChange={noop}
          isLoading={isLoading}
          isFetching={isFetching}
          error={error}
          onRetry={() => void refetch()}
          emptyTitle="No calls match these filters"
          emptyDescription="Try a different date range, or clear the search."
        />
      </div>
    </>
  )
}
