import { useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { cardTableHead, cardTablePanel } from "@/components/data-table/card-table-styles"
import { FormField } from "@/components/forms/form-field"
import { pageTabBarClass, pageTabClass } from "@/components/layouts/page-tab-styles"
import { BusinessClock } from "@/components/shared/business-clock"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Icon } from "@/components/shared/icon"
import { PageHeader } from "@/components/shared/page-header"
import { DatePicker } from "@/features/calendar/components/date-picker"
import { filledField } from "@/features/onboarding/field-styles"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { cn } from "@/lib/utils"
import { formatCurrency } from "@/utils/format"
import { useCreateJob, useJobs, useToggleTask } from "../api/get-jobs"
import { boardColumns, dateRange, jobStatusLabels, otherStates, progressOf, shortDay, type Job, type JobStatus } from "../types"

const tabs = [
  { value: "board", label: "Project board" },
  { value: "scheduling", label: "Job scheduling" },
  { value: "tasks", label: "Task management" },
] as const
const tone: Record<JobStatus, "success" | "warning" | "neutral" | "destructive"> = { new: "neutral", approved: "success", scheduled: "success", in_progress: "warning", completed: "success", on_hold: "warning", cancelled: "destructive" }

function noteOf(j: Job) {
  if (j.status === "completed") return `Completed ${shortDay(j.endDate)}`
  if (j.status === "in_progress") return `${shortDay(j.startDate)}–${new Date(`${j.endDate}T12:00:00`).getDate()} · ${j.crew}`
  if (j.status === "scheduled") return `${shortDay(j.startDate)} · ${j.crew}`
  return j.note
}

function JobCard({ job }: { job: Job }) {
  const progress = progressOf(job)
  return (
    <Link to={`/jobs/${job.id}`} className="block cursor-pointer rounded-xl border border-transparent bg-card p-3.5 shadow-xs outline-none transition hover:-translate-y-px hover:border-primary/60 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{job.customerName}</p>
          <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{job.project}</p>
        </div>
        <p className="shrink-0 text-sm font-semibold tabular-nums">{formatCurrency(job.value)}</p>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3">
        <Badge variant={tone[job.status]} className="h-[22px] shrink-0 text-[10px]">{jobStatusLabels[job.status]}</Badge>
        <p className="truncate text-[10px] text-muted-foreground">{noteOf(job) || "—"}</p>
      </div>
      {(job.status === "in_progress" || job.status === "completed") && (
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Job progress" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
        </div>
      )}
    </Link>
  )
}

function CreateJobDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const navigate = useNavigate()
  const create = useCreateJob()
  const [f, setF] = useState({ customerName: "", project: "", address: "", value: "", startDate: "", endDate: "", crew: "Crew A" })
  const [error, setError] = useState<string | null>(null)
  const set = (p: Partial<typeof f>) => { setF((x) => ({ ...x, ...p })); setError(null) }

  const submit = () => {
    if (f.customerName.trim().length < 2) return setError("Enter the customer’s name.")
    if (f.project.trim().length < 2) return setError("Enter the project.")
    if (!/^\d+(\.\d{1,2})?$/.test(f.value)) return setError("Enter the job value as an amount, like 12800.")
    if (f.startDate && f.endDate && f.endDate < f.startDate) return setError("The end date can’t be before the start date.")
    create.mutate(
      { customerName: f.customerName.trim(), project: f.project.trim(), address: f.address.trim() || "Address to be confirmed", value: Number(f.value), startDate: f.startDate, endDate: f.endDate || f.startDate, crew: f.crew || "Crew A", team: ["Alex Morgan"] },
      { onSuccess: (j) => { toast.add({ title: `${j.number} created.` }); onOpenChange(false); setF({ customerName: "", project: "", address: "", value: "", startDate: "", endDate: "", crew: "Crew A" }); navigate(`/jobs/${j.id}`) }, onError: (e) => setError(e.message) },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="max-h-[92svh] gap-0 overflow-y-auto rounded-2xl p-8 sm:max-w-[600px]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <DialogTitle className="text-2xl leading-8 font-semibold tracking-tight">Create job</DialogTitle>
            <DialogDescription className="mt-1 text-xs text-muted-foreground">Add a job to the board. Leave the dates empty to schedule it later.</DialogDescription>
          </div>
          <button type="button" aria-label="Close" onClick={() => onOpenChange(false)} className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"><Icon name="close" size={20} /></button>
        </div>
        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          <FormField label="Customer" htmlFor="job-customer"><Input id="job-customer" className={filledField} value={f.customerName} onChange={(e) => set({ customerName: e.target.value })} /></FormField>
          <FormField label="Project" htmlFor="job-project"><Input id="job-project" className={filledField} placeholder="e.g. Roof replacement" value={f.project} onChange={(e) => set({ project: e.target.value })} /></FormField>
          <div className="sm:col-span-2"><FormField label="Service address" htmlFor="job-address"><Input id="job-address" className={filledField} value={f.address} onChange={(e) => set({ address: e.target.value })} /></FormField></div>
          <FormField label="Job value ($)" htmlFor="job-value"><Input id="job-value" inputMode="decimal" className={filledField} value={f.value} onChange={(e) => set({ value: e.target.value })} /></FormField>
          <FormField label="Crew" htmlFor="job-crew"><Input id="job-crew" className={filledField} value={f.crew} onChange={(e) => set({ crew: e.target.value })} /></FormField>
          <FormField label="Start date" htmlFor="job-start"><DatePicker id="job-start" value={f.startDate} onChange={(v) => set({ startDate: v })} placeholder="Not scheduled" /></FormField>
          <FormField label="End date" htmlFor="job-end"><DatePicker id="job-end" value={f.endDate} onChange={(v) => set({ endDate: v })} placeholder="Same day" /></FormField>
        </div>
        {error && <p role="alert" className="mt-5 text-xs text-destructive">{error}</p>}
        <div className="mt-8 flex justify-end gap-3">
          <Button variant="secondary" className="w-[130px]" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button className="w-[150px]" disabled={create.isPending} onClick={submit}>{create.isPending ? "Creating…" : "Create job"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function Stat({ label, value, detail, loading }: { label: string; value: string; detail: string; loading: boolean }) {
  return (
    <Card className="gap-0 p-5">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      {loading ? <Skeleton className="mt-3 h-9 w-24" /> : <p className="mt-2 text-[29px] leading-9 font-semibold tracking-tight">{value}</p>}
      <p className="mt-2 text-[11px] font-medium text-success">{detail}</p>
    </Card>
  )
}

export default function JobsPage() {
  const navigate = useNavigate()
  const [timezone, setTimezone] = useBusinessTimezone()
  const [params, setParams] = useSearchParams()
  const tab = params.get("tab") ?? "board"
  const q = params.get("q") ?? ""
  const state = params.get("state")
  const [creating, setCreating] = useState(false)
  const [tomorrow] = useState(() => new Date(Date.now() + 86_400_000).toISOString().slice(0, 10))
  const { data, isLoading, error, refetch } = useJobs()
  const toggle = useToggleTask()

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "") next.delete(k)
      else next.set(k, v)
    }
    setParams(next, { replace: true })
  }

  const needle = q.trim().toLowerCase()
  const jobs = (data ?? []).filter((j) => !needle || j.customerName.toLowerCase().includes(needle) || j.project.toLowerCase().includes(needle) || j.address.toLowerCase().includes(needle) || j.number.toLowerCase().includes(needle))
  const by = (st: JobStatus) => jobs.filter((j) => j.status === st)
  const all = data ?? []
  const active = all.filter((j) => ["approved", "scheduled", "in_progress"].includes(j.status))
  const done = all.filter((j) => j.status === "completed")
  const crews = new Set(active.map((j) => j.crew).filter(Boolean)).size

  return (
    <>
      <PageHeader title="Jobs & projects" description="From approved to beautifully done." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <nav aria-label="Job views" className={pageTabBarClass}>
        {tabs.map((t) => (
          <button key={t.value} type="button" aria-current={tab === t.value ? "page" : undefined} className={pageTabClass(tab === t.value)} onClick={() => set({ tab: t.value === "board" ? null : t.value, state: null })}>{t.label}</button>
        ))}
      </nav>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <label className="relative block w-full sm:w-[370px]">
          <span className="sr-only">Search jobs, customer or address</span>
          <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" />
          <input type="search" value={q} onChange={(e) => set({ q: e.target.value })} placeholder="Search jobs, customer or address" className="h-10 w-full rounded-lg border border-border bg-card pr-3 pl-10 text-xs outline-none placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:ring-1 focus-visible:ring-foreground" />
        </label>
        <Button variant="secondary" className="w-[160px]" nativeButton={false} render={<Link to="/calendar/team" />}>Team availability</Button>
        <Button className="ml-auto w-[150px]" onClick={() => setCreating(true)}>Create job</Button>
      </div>

      {error ? (
        <ErrorState title="We couldn’t load jobs" description="Check your connection and try again." details={error.message} onRetry={() => void refetch()} />
      ) : (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat loading={isLoading} label="Active projects" value={String(active.length)} detail={`${crews} crews · ${new Set(active.flatMap((j) => j.team)).size} team members`} />
            <Stat loading={isLoading} label="Scheduled this week" value={String(all.filter((j) => j.status === "scheduled").length)} detail={`${all.filter((j) => j.status === "scheduled" && j.startDate && j.startDate <= tomorrow).length} starting soon`} />
            <Stat loading={isLoading} label="On-time completion" value="92%" detail="↑ 8% this month" />
            <Stat loading={isLoading} label="Completed" value={String(done.length)} detail={`${formatCurrency(done.reduce((n, j) => n + j.value, 0))} delivered`} />
          </div>

          {isLoading ? (
            <Skeleton className="h-96" />
          ) : tab === "board" ? (
            <>
              {state && otherStates.includes(state as JobStatus) ? (
                <div>
                  <h3 className="mb-3 text-[15px] font-semibold">{jobStatusLabels[state as JobStatus]} · {by(state as JobStatus).length}</h3>
                  {by(state as JobStatus).length === 0 ? <EmptyState title="Nothing here" description="No jobs are in this state." /> : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{by(state as JobStatus).map((j) => <JobCard key={j.id} job={j} />)}</div>}
                </div>
              ) : (
                <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-4">
                  {boardColumns.map((col) => (
                    <section key={col} aria-label={jobStatusLabels[col]} className="rounded-2xl bg-black/[0.04] p-2">
                      <header className="flex items-center justify-between px-2.5 pt-1.5 pb-3">
                        <h3 className="text-[13px] font-semibold">{jobStatusLabels[col]}</h3>
                        <span className="rounded-full bg-card px-2 py-0.5 text-[10px] font-semibold tabular-nums">{by(col).length}</span>
                      </header>
                      <div className="space-y-2.5">
                        {by(col).map((j) => <JobCard key={j.id} job={j} />)}
                        {by(col).length === 0 && <p className="rounded-xl border border-dashed border-border px-4 py-5 text-center text-[11px] text-muted-foreground">No jobs</p>}
                      </div>
                    </section>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="text-muted-foreground">Other states:</span>
                {otherStates.map((st) => (
                  <button key={st} type="button" aria-pressed={state === st} onClick={() => set({ state: state === st ? null : st })} className={cn("h-[25px] cursor-pointer rounded-full px-3 text-[10px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring", state === st ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/70")}>
                    {jobStatusLabels[st]} ({by(st).length})
                  </button>
                ))}
              </div>
            </>
          ) : tab === "scheduling" ? (
            <div className={cn("overflow-x-auto", cardTablePanel)}>
              <table className="w-full min-w-[720px] text-left text-xs">
                <thead className={cardTableHead}><tr>{["Job", "Customer", "Dates", "Crew", "Status"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
                <tbody>
                  {[...jobs].sort((a, b) => (a.startDate || "9").localeCompare(b.startDate || "9")).map((j) => (
                    <tr key={j.id} className="cursor-pointer hover:[&>td]:bg-accent/60" onClick={() => navigate(`/jobs/${j.id}`)}>
                      <td className="font-semibold">{j.number}<span className="block text-[10px] font-normal text-muted-foreground">{j.project}</span></td>
                      <td>{j.customerName}</td>
                      <td>{dateRange(j.startDate, j.endDate)}</td>
                      <td>{j.crew || "—"}</td>
                      <td><Badge variant={tone[j.status]} className="h-[22px] text-[10px]">{jobStatusLabels[j.status]}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {jobs.filter((j) => j.status !== "completed" && j.status !== "cancelled").map((j) => (
                <Card key={j.id} className="gap-0 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <Link to={`/jobs/${j.id}`} className="text-sm font-semibold hover:underline">{j.customerName} · {j.project}</Link>
                    <span className="text-[11px] text-muted-foreground">{progressOf(j)}%</span>
                  </div>
                  <ul className="mt-4 space-y-2.5">
                    {j.tasks.map((t) => (
                      <li key={t.id}>
                        <label className="flex cursor-pointer items-center gap-3 text-xs">
                          <Checkbox checked={t.done} onCheckedChange={() => toggle.mutate({ jobId: j.id, taskId: t.id }, { onError: (e) => toast.add({ title: "Couldn’t update the task", description: e.message }) })} />
                          <span className={t.done ? "text-muted-foreground line-through" : ""}>{t.title}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </Card>
              ))}
              {jobs.filter((j) => j.status !== "completed" && j.status !== "cancelled").length === 0 && <EmptyState title="No open tasks" description="Open jobs and their tasks appear here." />}
            </div>
          )}
        </div>
      )}
      <CreateJobDialog open={creating} onOpenChange={setCreating} />
    </>
  )
}
