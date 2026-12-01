import { useMemo, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/toast"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cardTableHead, cardTablePanel } from "@/components/data-table/card-table-styles"
import { FilterDrawer } from "@/components/shared/filter-drawer"
import { MobilePipeline } from "./mobile-pipeline"
import { useIsMobile } from "@/hooks/use-mobile"
import { Dropdown } from "@/components/forms/dropdown"
import { pageTabBarClass, pageTabClass } from "@/components/layouts/page-tab-styles"
import { BusinessClock } from "@/components/shared/business-clock"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Icon } from "@/components/shared/icon"
import { PageHeader } from "@/components/shared/page-header"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { formatCurrency } from "@/utils/format"
import { useLeads, useMoveLead } from "../api/get-leads"
import { leadStages, stageLabel, type LeadStage } from "../types"
import { AddLeadDialog } from "./add-lead-dialog"
import { PipelineBoard } from "./pipeline-board"

const views = [
  { id: "pipeline", label: "Pipeline", to: "/leads" },
  { id: "all", label: "All leads", to: "/leads?view=all" },
  { id: "priority", label: "Priority leads", to: "/leads?view=priority" },
] as const

const sourceOf = (meta: string) => meta.split(" · ")[0]

export default function LeadsPage() {
  const [timezone, setTimezone] = useBusinessTimezone()
  const [params, setParams] = useSearchParams()
  const view = (params.get("view") ?? "pipeline") as (typeof views)[number]["id"]
  const q = params.get("q") ?? ""
  const source = params.get("source") ?? "all"
  const priorityOnly = view === "priority" || params.get("priority") === "1"
  const asTable = view === "all" || params.get("layout") === "table"
  const [adding, setAdding] = useState(false)

  const { data, isLoading, error, refetch } = useLeads()
  const move = useMoveLead()

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "") next.delete(k)
      else next.set(k, v)
    }
    setParams(next, { replace: true })
  }

  const sources = useMemo(() => [...new Set((data?.data ?? []).map((l) => sourceOf(l.meta)))].sort(), [data])
  const leads = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return (data?.data ?? []).filter(
      (l) =>
        (!priorityOnly || l.priority) &&
        (source === "all" || sourceOf(l.meta) === source) &&
        (!needle || l.name.toLowerCase().includes(needle) || l.email.toLowerCase().includes(needle) || l.service.toLowerCase().includes(needle)),
    )
  }, [data, q, priorityOnly, source])

  const moveLead = (id: string, stage: LeadStage) => {
    const lead = data?.data.find((l) => l.id === id)
    move.mutate(
      { id, stage },
      {
        onSuccess: () => toast.add({ title: `${lead?.name ?? "Lead"} moved to ${stageLabel(stage)}.` }),
        onError: (e) => toast.add({ title: "Couldn’t move the lead", description: e.message }),
      },
    )
  }

  const s = data?.summary
  const isMobile = useIsMobile()
  const filterCount = (source !== "all" ? 1 : 0) + (params.get("priority") === "1" ? 1 : 0)

  return (
    <>
      <PageHeader
        title="Leads & pipeline"
        description={isMobile && s ? `${formatCurrency(s.openPipelineValue)} open · ${s.activeLeads} active · ${s.winRatePercent}% win rate` : "Turn new conversations into your next job."}
        actions={
          <>
            <BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />
            <Button aria-label="Add lead" className="size-11 px-0 text-xl md:hidden" onClick={() => setAdding(true)}>+</Button>
          </>
        }
      />
      <nav aria-label="Leads views" className={pageTabBarClass}>
        {views.map((v) => (
          <Link key={v.id} to={v.to} aria-current={view === v.id ? "page" : undefined} className={pageTabClass(view === v.id)}>
            {v.label}
          </Link>
        ))}
      </nav>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <label className="relative block w-full sm:w-[300px]">
          <span className="sr-only">Search leads</span>
          <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => set({ q: e.target.value })}
            placeholder="Search leads"
            className="h-10 w-full rounded-lg border border-border bg-card pr-3 pl-10 text-xs outline-none placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:ring-1 focus-visible:ring-foreground"
          />
        </label>
        {isMobile ? (
          <FilterDrawer activeCount={filterCount} onClear={() => set({ source: null, priority: null })} className="w-full sm:w-[150px]">
            <div className="space-y-1.5">
              <label htmlFor="lead-source-filter" className="text-[11px] font-semibold">
                Source
              </label>
              <Dropdown id="lead-source-filter" value={source} onChange={(v) => set({ source: v === "all" ? null : v })} options={[{ value: "all", label: "All sources" }, ...sources.map((x) => ({ value: x, label: x }))]} />
            </div>
            <label className="flex cursor-pointer items-center justify-between gap-3 text-xs font-medium">
              High priority only
              <Switch className="cursor-pointer" checked={params.get("priority") === "1"} onCheckedChange={(on) => set({ priority: on ? "1" : null })} />
            </label>
          </FilterDrawer>
        ) : (
        <Popover>
          <PopoverTrigger render={<Button variant="secondary" className="w-[150px]" />}>
            Filters{filterCount > 0 && <Badge className="ml-1.5 h-[18px] bg-primary px-1.5 text-[10px] text-primary-foreground">{filterCount}</Badge>}
          </PopoverTrigger>
          <PopoverContent align="start" className="w-72 gap-4 rounded-xl p-4">
            <div className="space-y-1.5">
              <label htmlFor="lead-source-filter" className="text-[11px] font-semibold">
                Source
              </label>
              <Dropdown id="lead-source-filter" value={source} onChange={(v) => set({ source: v === "all" ? null : v })} options={[{ value: "all", label: "All sources" }, ...sources.map((x) => ({ value: x, label: x }))]} />
            </div>
            <label className="flex cursor-pointer items-center justify-between gap-3 text-xs font-medium">
              High priority only
              <Switch className="cursor-pointer" checked={params.get("priority") === "1"} onCheckedChange={(on) => set({ priority: on ? "1" : null })} />
            </label>
            <Button variant="secondary" size="sm" disabled={filterCount === 0} onClick={() => set({ source: null, priority: null })}>
              Clear filters
            </Button>
          </PopoverContent>
        </Popover>
        )}
        {view !== "all" && (
          <Button variant="secondary" className="w-[150px] max-md:hidden" aria-pressed={asTable} onClick={() => set({ layout: asTable ? null : "table" })}>
            {asTable ? "Board view" : "Table view"}
          </Button>
        )}
        <Button className="ml-auto w-[150px] max-md:hidden" onClick={() => setAdding(true)}>
          Add lead
        </Button>
      </div>

      {error ? (
        <ErrorState title="We couldn’t load your leads" description="Check your connection and try again." details={error.message} onRetry={() => void refetch()} />
      ) : (
        <div className="space-y-5">
          <Card className="grid grid-cols-2 gap-0 p-0 max-md:hidden sm:grid-cols-4 [&>div+div]:border-l [&>div]:border-border">
            {isLoading || !s ? (
              <Skeleton className="col-span-full m-5 h-12" />
            ) : (
              <>
                <div className="px-6 py-5">
                  <p className="text-[11px] font-medium text-muted-foreground">Total open pipeline</p>
                  <p className="mt-1.5 text-[26px] leading-8 font-semibold tracking-tight">{formatCurrency(s.openPipelineValue)}</p>
                </div>
                <div className="px-6 py-5">
                  <p className="text-[11px] font-medium text-muted-foreground">Active leads</p>
                  <p className="mt-1.5 text-[26px] leading-8 font-semibold tracking-tight">{s.activeLeads}</p>
                </div>
                <div className="px-6 py-5">
                  <p className="text-[11px] font-medium text-muted-foreground">Win rate</p>
                  <p className="mt-1.5 text-[26px] leading-8 font-semibold tracking-tight">{s.winRatePercent}%</p>
                </div>
                <div className="flex flex-col items-start justify-center gap-1.5 px-6 py-5">
                  <p className="text-[11px] font-medium text-muted-foreground">This week</p>
                  <Badge variant="success" className="h-[26px] text-[11px]">
                    ↑ {s.newThisWeek} new leads
                  </Badge>
                </div>
              </>
            )}
          </Card>

          {isLoading ? (
            <div className="flex gap-4 overflow-hidden">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-[420px] w-[272px] shrink-0" />
              ))}
            </div>
          ) : leads.length === 0 ? (
            <EmptyState title="No leads match these filters" description="Clear the search or filters to see everything." />
          ) : asTable ? (
            <div className="space-y-3">
            <div className={cardTablePanel}>
              <Table>
                <TableHeader className={cardTableHead}>
                  <TableRow>
                    <TableHead>Lead</TableHead>
                    <TableHead>Stage</TableHead>
                    <TableHead>Service</TableHead>
                    <TableHead>Value</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Owner</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leads.map((l) => (
                    <TableRow key={l.id} className="hover:bg-muted/60">
                      <TableCell>
                        <Link to={`/leads/${l.id}`} className="cursor-pointer text-xs font-semibold hover:underline">
                          {l.name}
                        </Link>
                        <p className="mt-0.5 text-[10px] text-muted-foreground">{l.email}</p>
                      </TableCell>
                      <TableCell className="text-xs">{leadStages.find((x) => x.id === l.stage)?.label}</TableCell>
                      <TableCell className="text-xs">{l.service}</TableCell>
                      <TableCell className="text-xs tabular-nums">{l.estimatedValue ? formatCurrency(l.estimatedValue) : "—"}</TableCell>
                      <TableCell className="text-xs">{l.meta}</TableCell>
                      <TableCell className="text-xs">{l.owner}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <p className="text-[11px] text-muted-foreground">Showing {leads.length} of {data?.data.length ?? 0} leads</p>
            </div>
          ) : (
            <>
              {isMobile ? <MobilePipeline leads={leads} onMove={moveLead} /> : <><PipelineBoard leads={leads} onMove={moveLead} />
              <p className="text-[11px] text-muted-foreground">Scroll horizontally for all eight stages · Drag a card to change its status, or use the card menu</p></>}
            </>
          )}
        </div>
      )}
      <AddLeadDialog open={adding} onOpenChange={setAdding} />
    </>
  )
}
