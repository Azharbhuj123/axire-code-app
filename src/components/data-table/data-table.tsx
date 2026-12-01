import type { ReactNode } from "react"
import {
  useTable,
  type ColumnDef,
  type OnChangeFn,
  type PaginationState,
  type RowData,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table"
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { cardTableHead, cardTablePanel } from "./card-table-styles"
import { dataTableFeatures } from "./features"
import { DataTablePagination } from "./data-table-pagination"

const NO_ROWS: never[] = []

export interface DataTableProps<TData extends RowData> {
  columns: ColumnDef<typeof dataTableFeatures, TData>[]
  data: TData[] | undefined
  /** Total rows on the server, for page count. */
  rowCount: number | undefined
  pagination: PaginationState
  sorting: SortingState
  rowSelection: RowSelectionState
  onPaginationChange: OnChangeFn<PaginationState>
  onSortingChange: OnChangeFn<SortingState>
  onRowSelectionChange: OnChangeFn<RowSelectionState>
  isLoading?: boolean
  /** True while refetching with previous data still shown. */
  isFetching?: boolean
  error?: Error | null
  onRetry?: () => void
  getRowId?: (row: TData) => string
  /** Makes rows clickable (also reachable by keyboard). */
  onRowClick?: (row: TData) => void
  /** Label for the footer count, e.g. "calls". */
  itemLabel?: string
  toolbar?: ReactNode
  /** "cards": rows are separate white cards on a tinted panel. */
  variant?: "default" | "cards"
  emptyTitle?: string
  emptyDescription?: string
}

/** Server-driven table: sorting and pagination are done by the API, not in the browser. */
export function DataTable<TData extends RowData>({
  columns,
  data,
  rowCount,
  pagination,
  sorting,
  rowSelection,
  onPaginationChange,
  onSortingChange,
  onRowSelectionChange,
  isLoading,
  isFetching,
  error,
  onRetry,
  getRowId,
  onRowClick,
  itemLabel,
  toolbar,
  variant = "cards",
  emptyTitle = "No results",
  emptyDescription = "Try adjusting your search or filters.",
}: DataTableProps<TData>) {
  const table = useTable({
    features: dataTableFeatures,
    columns,
    data: data ?? (NO_ROWS as TData[]),
    rowCount,
    manualPagination: true,
    manualSorting: true,
    getRowId,
    state: { pagination, sorting, rowSelection },
    onPaginationChange,
    onSortingChange,
    onRowSelectionChange,
  })

  const rows = table.getRowModel().rows
  const colCount = columns.length
  const cards = variant === "cards"

  return (
    <div className="space-y-3">
      {toolbar}
      <div className={`mobile-cards ${cards ? cardTablePanel : "rounded-lg border"}`} aria-busy={isFetching}>
        <Table>
          <TableHeader className={cards ? cardTableHead : "bg-muted " + cardTableHead}>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header) => {
                  const sorted = header.column.getIsSorted()
                  return (
                    <TableHead key={header.id} aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}>
                      {header.isPlaceholder ? null : header.column.getCanSort() ? (
                        <Button variant="ghost" size="sm" className="-ml-2" onClick={header.column.getToggleSortingHandler()}>
                          <table.FlexRender header={header} />
                          {sorted === "asc" ? <ArrowUpIcon /> : sorted === "desc" ? <ArrowDownIcon /> : <ArrowUpDownIcon className="opacity-50" />}
                        </Button>
                      ) : (
                        <table.FlexRender header={header} />
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody className={isFetching && !isLoading ? "opacity-60" : undefined}>
            {isLoading ? (
              Array.from({ length: Math.min(pagination.pageSize, 5) }, (_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={colCount}><Skeleton className="h-5 w-full" /></TableCell>
                </TableRow>
              ))
            ) : error ? (
              <TableRow>
                <TableCell colSpan={colCount}><ErrorState description="We couldn’t load this table." details={error.message} onRetry={onRetry} className="py-8" /></TableCell>
              </TableRow>
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={colCount}><EmptyState title={emptyTitle} description={emptyDescription} /></TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                  className={onRowClick ? "cursor-pointer hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none" : undefined}
                  tabIndex={onRowClick ? 0 : undefined}
                  onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                  onKeyDown={onRowClick ? (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onRowClick(row.original)) : undefined}
                >
                  {row.getAllCells().map((cell) => (
                    <TableCell key={cell.id} data-label={typeof cell.column.columnDef.header === "string" ? cell.column.columnDef.header : undefined}><table.FlexRender cell={cell} /></TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
      <DataTablePagination
        pageIndex={pagination.pageIndex}
        pageSize={pagination.pageSize}
        rowCount={rowCount ?? 0}
        selectedCount={Object.keys(rowSelection).length}
        shownCount={rows.length}
        itemLabel={itemLabel}
        onPageChange={(pageIndex) => onPaginationChange((p) => ({ ...p, pageIndex }))}
        onPageSizeChange={(pageSize) => onPaginationChange({ pageIndex: 0, pageSize })}
      />
    </div>
  )
}
