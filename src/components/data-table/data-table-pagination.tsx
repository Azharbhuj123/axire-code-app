import { cn } from "@/lib/utils"

interface Props {
  pageIndex: number
  pageSize: number
  rowCount: number
  selectedCount: number
  /** Rows on the current page. */
  shownCount: number
  itemLabel?: string
  onPageChange: (pageIndex: number) => void
  onPageSizeChange: (pageSize: number) => void
}

/** 1 … 4 5 6 … 12, always showing the first, last and the pages around the current one. */
function pageList(current: number, last: number): (number | "gap")[] {
  // Few pages: show them all, as in the design.
  if (last <= 6) return Array.from({ length: last + 1 }, (_, i) => i)
  const pages = new Set([0, last, current - 1, current, current + 1].filter((p) => p >= 0 && p <= last))
  const sorted = [...pages].sort((a, b) => a - b)
  const out: (number | "gap")[] = []
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("gap")
    out.push(p)
  })
  return out
}

const linkClass = "shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-medium sm:px-2.5 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"

/** Figma: "Showing 8 of 48 calls" on the left, "← Previous 1 2 3 … Next →" on the right. */
export function DataTablePagination({ pageIndex, pageSize, rowCount, selectedCount, shownCount, itemLabel = "results", onPageChange }: Props) {
  const last = Math.max(0, Math.ceil(rowCount / pageSize) - 1)
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pr-16 text-[11px] text-muted-foreground sm:pr-0">
      <p>
        {selectedCount > 0 ? `${selectedCount} selected · ` : ""}Showing {shownCount} of {rowCount} {itemLabel}
      </p>
      {last > 0 && (
        <nav aria-label="Pagination" className="flex max-w-full flex-wrap items-center justify-center gap-1 text-foreground sm:gap-1.5">
          <button type="button" aria-label="Previous page" className={cn(linkClass, "inline-flex h-9 min-w-9 items-center justify-center")} disabled={pageIndex === 0} onClick={() => onPageChange(pageIndex - 1)}>
            <span aria-hidden>←</span>
            <span className="sr-only sm:not-sr-only sm:ml-1">Previous</span>
          </button>
          {pageList(pageIndex, last).map((p, i) =>
            p === "gap" ? (
              <span key={`gap-${i}`} aria-hidden className="px-1 text-muted-foreground">
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                aria-label={`Page ${p + 1}`}
                aria-current={p === pageIndex ? "page" : undefined}
                onClick={() => onPageChange(p)}
                className={cn(linkClass, "grid h-9 min-w-8 place-items-center px-1 text-center text-sm sm:min-w-9 sm:px-2.5", p === pageIndex ? "bg-primary font-bold text-primary-foreground shadow-sm ring-2 ring-primary/40 hover:bg-primary" : "text-muted-foreground hover:text-foreground")}
              >
                {p + 1}
              </button>
            ),
          )}
          <button type="button" aria-label="Next page" className={cn(linkClass, "inline-flex h-9 min-w-9 items-center justify-center")} disabled={pageIndex >= last} onClick={() => onPageChange(pageIndex + 1)}>
            <span className="sr-only sm:not-sr-only sm:mr-1">Next</span>
            <span aria-hidden>→</span>
          </button>
        </nav>
      )}
    </div>
  )
}
