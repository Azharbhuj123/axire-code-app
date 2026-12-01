import { useEffect } from "react"

/**
 * On phones every table is shown as a stack of cards (see `.mobile-cards` in index.css). The hand-written tables do not carry the
 * column names on their cells, so this reads them from the header and puts them there as `data-label`, and marks the panel around each
 * table so the same styles apply. It re-runs when the page changes, so a table that appears later (a tab, a loaded list) is covered too.
 * It changes attributes only, never content, and on a wide screen the attributes have no effect.
 */
export function useCardTables() {
  useEffect(() => {
    let frame = 0
    const apply = () => {
      frame = 0
      document.querySelectorAll("table:not([role='grid'], .rdp-month_grid)").forEach((table) => {
        if (!table.closest(".mobile-cards")) (table.closest<HTMLElement>(".glass") ?? table.parentElement)?.setAttribute("data-cards-wrap", "")
        const labels = Array.from(table.querySelectorAll("thead th")).map((th) => th.textContent?.trim() ?? "")
        if (labels.every((l) => !l)) return
        table.querySelectorAll("tbody tr").forEach((row) => {
          Array.from(row.children).forEach((cell, i) => {
            if (!(cell instanceof HTMLTableCellElement) || cell.colSpan > 1 || cell.hasAttribute("data-label") || !labels[i]) return
            cell.setAttribute("data-label", labels[i])
          })
        })
      })
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply)
    }
    apply()
    const observer = new MutationObserver(schedule)
    observer.observe(document.body, { childList: true, subtree: true })
    return () => {
      observer.disconnect()
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])
}
