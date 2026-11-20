import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

const PAGE_SIZES = [10, 20, 50, 100]

interface Props {
  pageIndex: number
  pageSize: number
  rowCount: number
  selectedCount: number
  onPageChange: (pageIndex: number) => void
  onPageSizeChange: (pageSize: number) => void
}

export function DataTablePagination({ pageIndex, pageSize, rowCount, selectedCount, onPageChange, onPageSizeChange }: Props) {
  const pageCount = Math.max(1, Math.ceil(rowCount / pageSize))
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
      <div>{selectedCount > 0 ? `${selectedCount} selected · ` : ""}{rowCount} total</div>
      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2">
          Rows
          <select
            className="h-8 rounded-md border bg-background px-2 text-foreground"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
          >
            {PAGE_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <span>Page {pageIndex + 1} of {pageCount}</span>
        <Button variant="outline" size="icon-sm" aria-label="Previous page" disabled={pageIndex === 0} onClick={() => onPageChange(pageIndex - 1)}>
          <ChevronLeftIcon />
        </Button>
        <Button variant="outline" size="icon-sm" aria-label="Next page" disabled={pageIndex + 1 >= pageCount} onClick={() => onPageChange(pageIndex + 1)}>
          <ChevronRightIcon />
        </Button>
      </div>
    </div>
  )
}
