import { Link } from "react-router-dom"
import { pageTabBarClass, pageTabClass } from "@/components/layouts/page-tab-styles"
import { statusTabs, type CallsQuery } from "../types"

interface Props {
  active?: CallsQuery["status"]
  /** On the list page tabs change the filter in place; elsewhere they link to the list. */
  onSelect?: (status: CallsQuery["status"]) => void
}

export function CallStatusTabs({ active, onSelect }: Props) {
  return (
    <nav aria-label="Call status" className={pageTabBarClass}>
      {statusTabs.map((t) =>
        onSelect ? (
          <button key={t.value} type="button" aria-current={active === t.value ? "page" : undefined} className={pageTabClass(active === t.value)} onClick={() => onSelect(t.value)}>
            {t.label}
          </button>
        ) : (
          <Link key={t.value} to={t.value === "all" ? "/call-history" : `/call-history?status=${t.value}`} className={pageTabClass(false)}>
            {t.label}
          </Link>
        ),
      )}
    </nav>
  )
}
