import { useCallback, useMemo } from "react"
import { useSearchParams } from "react-router-dom"
import type { CallDateRange, CallsQuery } from "./types"

export interface CallFilters {
  status: CallsQuery["status"]
  date: CallDateRange
  source: string
  outcome: string
  search: string
  page: number
}

const defaults: CallFilters = { status: "all", date: "today", source: "all", outcome: "all", search: "", page: 1 }
const statuses = ["all", "ai", "owner", "missed"]
const dates = ["today", "yesterday", "week"]

/** Call-history filters live in the URL, so a filtered view can be shared and survives reloads. */
export function useCallFilters() {
  const [params, setParams] = useSearchParams()

  const filters = useMemo<CallFilters>(() => {
    const status = params.get("status") ?? defaults.status
    const date = params.get("date") ?? defaults.date
    const page = Number(params.get("page") ?? 1)
    return {
      status: (statuses.includes(status) ? status : defaults.status) as CallFilters["status"],
      date: (dates.includes(date) ? date : defaults.date) as CallDateRange,
      source: params.get("source") ?? defaults.source,
      outcome: params.get("outcome") ?? defaults.outcome,
      search: params.get("q") ?? defaults.search,
      page: Number.isInteger(page) && page > 0 ? page : 1,
    }
  }, [params])

  const update = useCallback(
    (patch: Partial<CallFilters>) => {
      const next = new URLSearchParams(params)
      const keyOf = { status: "status", date: "date", source: "source", outcome: "outcome", search: "q", page: "page" } as const
      for (const [k, v] of Object.entries(patch) as [keyof CallFilters, string | number][]) {
        if (v === defaults[k]) next.delete(keyOf[k])
        else next.set(keyOf[k], String(v))
      }
      // Changing any filter returns to the first page.
      if (!("page" in patch)) next.delete("page")
      setParams(next, { replace: true })
    },
    [params, setParams],
  )

  return { filters, update }
}
