import { Link, useSearchParams } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { BusinessClock } from "@/components/shared/business-clock"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Icon } from "@/components/shared/icon"
import { PageHeader } from "@/components/shared/page-header"
import { AiTabs } from "@/features/ai-receptionist/components/ai-tabs"
import { useCall, useCalls } from "@/features/call-history/api/get-calls"
import { handledByLabel, statusTabs, type CallsQuery } from "@/features/call-history/types"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { cn } from "@/lib/utils"
import { formatClock, formatDate, formatDuration } from "@/utils/format"

const filters = statusTabs

/** Conversations inbox: recent calls on the left, the selected thread on the right. */
export default function ConversationsPage() {
  const [timezone, setTimezone] = useBusinessTimezone()
  const [params, setParams] = useSearchParams()
  const status = (params.get("status") ?? "all") as CallsQuery["status"]
  const q = params.get("q") ?? ""
  const search = useDebouncedValue(q)

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "") next.delete(k)
      else next.set(k, v)
    }
    setParams(next, { replace: true })
  }

  const list = useCalls({ status, date: "week", source: "all", outcome: "all", search, page: 1, pageSize: 30 })
  const selectedId = params.get("c") ?? list.data?.data[0]?.id
  const thread = useCall(selectedId)

  return (
    <>
      <PageHeader title="Conversations" description="Every conversation, in one place." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <AiTabs />

      <div className="grid items-start gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
        <Card className="gap-0 p-0">
          <div className="space-y-3 border-b border-border p-4">
            <label className="relative block">
              <span className="sr-only">Search conversations</span>
              <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" />
              <input
                type="search"
                value={q}
                onChange={(e) => set({ q: e.target.value, c: null })}
                placeholder="Search caller or number"
                className="h-10 w-full rounded-lg border border-transparent bg-muted pr-3 pl-10 text-xs outline-none placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:bg-card focus-visible:ring-1 focus-visible:ring-foreground"
              />
            </label>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter conversations">
              {filters.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  aria-pressed={status === t.value}
                  onClick={() => set({ status: t.value === "all" ? null : t.value, c: null })}
                  className={cn(
                    "cursor-pointer rounded-full px-3 py-1.5 text-[11px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    status === t.value ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-border",
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {list.error ? (
            <ErrorState title="Couldn’t load conversations" description="Check your connection and try again." details={list.error.message} onRetry={() => void list.refetch()} className="py-10" />
          ) : list.isLoading ? (
            <div className="space-y-2 p-4">
              {[0, 1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : list.data && list.data.data.length === 0 ? (
            <EmptyState title="No conversations found" description="Try a different filter, or clear the search." />
          ) : (
            <ul className="thin-scrollbar max-h-[640px] overflow-y-auto p-2">
              {list.data?.data.map((c) => {
                const on = c.id === selectedId
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      aria-current={on ? "true" : undefined}
                      onClick={() => set({ c: c.id })}
                      className={cn("flex w-full cursor-pointer items-start gap-3 rounded-lg px-3 py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring", on ? "bg-accent" : "hover:bg-muted")}
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-xs font-semibold">{c.callerName[0]}</span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="truncate text-xs font-semibold">{c.callerName}</span>
                          <span className="shrink-0 text-[10px] text-muted-foreground tabular-nums">{formatClock(c.startedAt, timezone)}</span>
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">{c.outcome} · {formatDuration(c.durationSeconds)}</span>
                        <span className={cn("mt-1 block text-[10px] font-medium", c.handledBy === "missed" ? "text-destructive" : "text-success")}>{handledByLabel[c.handledBy]}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        <Card className="min-h-[480px] gap-0 p-6">
          {thread.isLoading || (!thread.data && !thread.error && selectedId) ? (
            <div className="space-y-4">
              <Skeleton className="h-8 w-72" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          ) : thread.error ? (
            <ErrorState title="Couldn’t load this conversation" description="Check your connection and try again." details={thread.error.message} onRetry={() => void thread.refetch()} className="py-10" />
          ) : !thread.data ? (
            <EmptyState title="Select a conversation" description="Pick one on the left to read the full thread." />
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold">{thread.data.callerName}</h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {thread.data.phone} · {formatDate(thread.data.startedAt, timezone)} · {formatClock(thread.data.startedAt, timezone)} · {formatDuration(thread.data.durationSeconds)}
                  </p>
                </div>
                <Badge variant="success" className="h-[25px] text-[10px]">
                  {handledByLabel[thread.data.handledBy]} · {thread.data.outcome}
                </Badge>
              </div>

              <dl className="mt-6 grid gap-x-6 gap-y-4 rounded-xl bg-muted p-4 sm:grid-cols-2">
                {[
                  ["Service", thread.data.summary.service],
                  ["Urgency", thread.data.summary.urgency],
                  ["Property", thread.data.summary.property],
                  ["Next action", thread.data.summary.nextAction],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-[9px] font-semibold tracking-wide text-muted-foreground uppercase">{label}</dt>
                    <dd className="mt-1 text-xs font-medium">{value}</dd>
                  </div>
                ))}
              </dl>

              <ol className="mt-8 space-y-3" aria-label="Transcript">
                {thread.data.transcript.map((line, i) => {
                  const ai = line.speaker === "ai"
                  return (
                    <li key={i} className={cn("flex", ai ? "justify-end" : "justify-start")}>
                      <div className={cn("max-w-[78%] rounded-xl px-4 py-3", ai ? "bg-accent" : "bg-muted")}>
                        <p className={cn("text-[9px] font-semibold tracking-wide uppercase", ai ? "text-success" : "text-muted-foreground")}>
                          {line.at} · {ai ? `${thread.data.agentName} / AI` : thread.data.callerName.split(" ")[0]}
                        </p>
                        <p className="mt-1.5 text-[13px] leading-5">{line.text}</p>
                      </div>
                    </li>
                  )
                })}
              </ol>

              <div className="mt-8 flex flex-wrap gap-3">
                <Button nativeButton={false} render={<Link to={`/call-history/${thread.data.id}`} />} className="w-[170px]">
                  Open call detail
                </Button>
                <Button variant="secondary" nativeButton={false} render={<Link to="/leads" />} className="w-[150px]">
                  Open lead profile
                </Button>
              </div>
            </>
          )}
        </Card>
      </div>
    </>
  )
}
