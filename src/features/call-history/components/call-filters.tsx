import { Dropdown, type DropdownOption } from "@/components/forms/dropdown"
import { FilterDrawer } from "@/components/shared/filter-drawer"
import { useIsMobile } from "@/hooks/use-mobile"
import { Icon } from "@/components/shared/icon"
import { dateOptions, outcomeOptions, sourceOptions, statusTabs, type CallsQuery } from "../types"
import type { CallFilters } from "../use-call-filters"

const asOptions = (values: string[]): DropdownOption[] => [{ value: "all", label: "All" }, ...values.map((v) => ({ value: v, label: v }))]

const chip = "h-10 w-full rounded-lg border-border text-[11px] font-medium data-[size=default]:h-10 sm:w-[154px]"

interface Props {
  filters: CallFilters
  onChange: (patch: Partial<CallFilters>) => void
}

/** Figma: search plus Date / Status / Source / Outcome filter chips. */
export function CallFilterBar({ filters, onChange }: Props) {
  const statusOptions: DropdownOption[] = statusTabs.map((t) => ({ value: t.value, label: t.value === "all" ? "All" : t.label }))
  const isMobile = useIsMobile()
  const search = (
    <label className="relative block w-full sm:w-[330px]">
      <span className="sr-only">Search caller or number</span>
      <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" />
      <input
        type="search"
        value={filters.search}
        onChange={(e) => onChange({ search: e.target.value })}
        placeholder="Search caller or number"
        className="h-11 w-full rounded-[12px] border border-input bg-input-bg pr-3 pl-10 text-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-search-cancel-button]:cursor-pointer"
      />
    </label>
  )
  if (isMobile) {
    const activeCount = [filters.date !== "today", filters.status !== "all", filters.source !== "all", filters.outcome !== "all"].filter(Boolean).length
    const field = (label: string, node: React.ReactNode) => (
      <div className="space-y-1.5"><p className="text-[11px] font-semibold">{label}</p>{node}</div>
    )
    const full = "h-11 w-full rounded-lg border-border text-xs"
    return (
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">{search}</div>
        <FilterDrawer activeCount={activeCount} onClear={() => onChange({ date: "today", status: "all", source: "all", outcome: "all" })} className="shrink-0">
          {field("Date", <Dropdown value={filters.date} onChange={(v) => onChange({ date: v as CallsQuery["date"] })} options={dateOptions} className={full} />)}
          {field("Status", <Dropdown value={filters.status} onChange={(v) => onChange({ status: v as CallsQuery["status"] })} options={statusOptions} className={full} />)}
          {field("Source", <Dropdown value={filters.source} onChange={(v) => onChange({ source: v })} options={asOptions(sourceOptions)} className={full} />)}
          {field("Outcome", <Dropdown value={filters.outcome} onChange={(v) => onChange({ outcome: v })} options={asOptions(outcomeOptions)} className={full} />)}
        </FilterDrawer>
      </div>
    )
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="relative block w-full sm:w-[330px]">
        <span className="sr-only">Search caller or number</span>
        <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" />
        <input
          type="search"
          value={filters.search}
          onChange={(e) => onChange({ search: e.target.value })}
          placeholder="Search caller or number"
          className="h-10 w-full rounded-lg border border-border bg-card pr-3 pl-10 text-xs outline-none placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:ring-1 focus-visible:ring-foreground [&::-webkit-search-cancel-button]:cursor-pointer"
        />
      </label>
      <div className="w-full sm:w-auto">
        <Dropdown
          value={filters.date}
          onChange={(v) => onChange({ date: v as CallsQuery["date"] })}
          options={dateOptions}
          className={chip}
          renderValue={(o) => `Date: ${o.label}`}
        />
      </div>
      <div className="w-full sm:w-auto">
        <Dropdown
          value={filters.status}
          onChange={(v) => onChange({ status: v as CallsQuery["status"] })}
          options={statusOptions}
          className={chip}
          renderValue={(o) => `Status: ${o.label}`}
        />
      </div>
      <div className="w-full sm:w-auto">
        <Dropdown value={filters.source} onChange={(v) => onChange({ source: v })} options={asOptions(sourceOptions)} className={chip} renderValue={(o) => `Source: ${o.label}`} />
      </div>
      <div className="w-full sm:w-auto">
        <Dropdown value={filters.outcome} onChange={(v) => onChange({ outcome: v })} options={asOptions(outcomeOptions)} className={chip} renderValue={(o) => `Outcome: ${o.label}`} />
      </div>
    </div>
  )
}
