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

const linkClass = "cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"

/** Figma: "Showing 8 of 48 calls" on the left, "← Previous 1 2 3 … Next →" on the right. */
export function DataTablePagination({ pageIndex, pageSize, rowCount, selectedCount, shownCount, itemLabel = "results", onPageChange }: Props) {
  const last = Math.max(0, Math.ceil(rowCount / pageSize) - 1)
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-muted-foreground">
      <p>
        {selectedCount > 0 ? `${selectedCount} selected · ` : ""}Showing {shownCount} of {rowCount} {itemLabel}
      </p>
      {last > 0 && (
        <nav aria-label="Pagination" className="flex items-center gap-1.5 text-foreground">
          <button type="button" className={linkClass} disabled={pageIndex === 0} onClick={() => onPageChange(pageIndex - 1)}>
            ← Previous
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
                className={cn(linkClass, "grid h-9 min-w-9 place-items-center text-center text-sm", p === pageIndex ? "bg-primary font-bold text-primary-foreground shadow-sm ring-2 ring-primary/40 hover:bg-primary" : "text-muted-foreground hover:text-foreground")}
              >
                {p + 1}
              </button>
            ),
          )}
          <button type="button" className={linkClass} disabled={pageIndex >= last} onClick={() => onPageChange(pageIndex + 1)}>
            Next →
          </button>
        </nav>
      )}
    </div>
  )
}
