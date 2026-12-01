import { useState } from "react"
import { Link } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { Dropdown } from "@/components/forms/dropdown"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { Icon } from "@/components/shared/icon"
import { DatePicker } from "@/features/calendar/components/date-picker"
import { filledField } from "@/features/onboarding/field-styles"
import { cn } from "@/lib/utils"
import { useAddTask, useDeleteTask, useToggleTask, useUpdateTask } from "../api/get-jobs"
import type { Job, JobTask, TaskInput, TaskPriority } from "../types"

const priorities: { value: TaskPriority; label: string }[] = [{ value: "low", label: "Low" }, { value: "normal", label: "Normal" }, { value: "high", label: "High" }]
const people = ["Alex Morgan", "Jamie Lee", "Sam Rivera", "Taylor Reed", "Crew A", "Crew B", "Crew C"]
const dueLabel = (ymd: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(new Date(`${ymd}T12:00:00`))
const empty: TaskInput = { title: "", assignee: "", dueDate: "", priority: "normal", notes: "" }

interface DialogState { jobId: string; task?: JobTask }

function TaskDialog({ state, jobs, onClose }: { state: DialogState | null; jobs: Job[]; onClose: () => void }) {
  const add = useAddTask()
  const update = useUpdateTask()
  const [jobId, setJobId] = useState(state?.jobId ?? "")
  const [f, setF] = useState<TaskInput>(state?.task ? { title: state.task.title, assignee: state.task.assignee ?? "", dueDate: state.task.dueDate ?? "", priority: state.task.priority ?? "normal", notes: state.task.notes ?? "" } : empty)
  const [error, setError] = useState<string | null>(null)
  const editing = Boolean(state?.task)
  const pending = add.isPending || update.isPending
  const set = (p: Partial<TaskInput>) => { setF((x) => ({ ...x, ...p })); setError(null) }

  const submit = () => {
    if (!jobId) return setError("Choose the job this task belongs to.")
    if (f.title.trim().length < 3) return setError("Give the task a short title.")
    const done = (msg: string) => () => { toast.add({ title: msg }); onClose() }
    const fail = (e: Error) => setError(e.message)
    if (editing) update.mutate({ jobId, taskId: state!.task!.id, patch: f }, { onSuccess: done("Task updated."), onError: fail })
    else add.mutate({ jobId, input: f }, { onSuccess: done("Task added."), onError: fail })
  }

  const open = jobs.filter((j) => j.status !== "cancelled")
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent showCloseButton={false} className="max-h-[92svh] gap-0 overflow-y-auto rounded-2xl p-8 sm:max-w-[560px]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <DialogTitle className="text-2xl leading-8 font-semibold tracking-tight">{editing ? "Edit task" : "New task"}</DialogTitle>
            <DialogDescription className="mt-1 text-xs text-muted-foreground">Tasks keep every job moving. Assign an owner and a due date.</DialogDescription>
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"><Icon name="close" size={20} /></button>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2"><label htmlFor="task-job" className="block text-[11px] font-semibold">Job</label><Dropdown id="task-job" disabled={editing} className={filledField} value={jobId} onChange={(v) => { setJobId(v); setError(null) }} placeholder="Choose a job" options={open.map((j) => ({ value: j.id, label: `${j.number} · ${j.customerName} · ${j.project}` }))} /></div>
          <div className="space-y-2 sm:col-span-2"><label htmlFor="task-title" className="block text-[11px] font-semibold">Task</label><Input id="task-title" className={filledField} placeholder="e.g. Order shingles" value={f.title} onChange={(e) => set({ title: e.target.value })} /></div>
          <div className="space-y-2"><label htmlFor="task-assignee" className="block text-[11px] font-semibold">Assigned to</label><Dropdown id="task-assignee" className={filledField} value={f.assignee} onChange={(v) => set({ assignee: v })} placeholder="Unassigned" options={[{ value: "", label: "Unassigned" }, ...people.map((p) => ({ value: p, label: p }))]} /></div>
          <div className="space-y-2"><label htmlFor="task-due" className="block text-[11px] font-semibold">Due date</label><DatePicker id="task-due" value={f.dueDate} onChange={(v) => set({ dueDate: v })} placeholder="No due date" /></div>
          <div className="space-y-2"><label htmlFor="task-priority" className="block text-[11px] font-semibold">Priority</label><Dropdown id="task-priority" className={filledField} value={f.priority} onChange={(v) => set({ priority: v as TaskPriority })} options={priorities} /></div>
          <div className="space-y-2 sm:col-span-2"><label htmlFor="task-notes" className="block text-[11px] font-semibold">Notes</label><Textarea id="task-notes" rows={3} className="rounded-lg border-transparent bg-muted text-xs" value={f.notes} onChange={(e) => set({ notes: e.target.value })} /></div>
        </div>
        {error && <p role="alert" className="mt-4 text-xs text-destructive">{error}</p>}
        <div className="mt-7 flex justify-end gap-3">
          <Button variant="secondary" className="w-[120px]" onClick={onClose}>Cancel</Button>
          <Button className="w-[150px]" disabled={pending} onClick={submit}>{pending ? "Saving…" : editing ? "Save task" : "Add task"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/** Task management: every job's tasks in one place, with create, edit, assign, complete and delete. */
export function TaskManager({ jobs, today }: { jobs: Job[]; today: string }) {
  const toggle = useToggleTask()
  const del = useDeleteTask()
  const [dialog, setDialog] = useState<DialogState | null>(null)
  const [deleting, setDeleting] = useState<{ job: Job; task: JobTask } | null>(null)
  const [jobFilter, setJobFilter] = useState("all")
  const [who, setWho] = useState("all")
  const [status, setStatus] = useState("open")
  const fail = (e: Error) => toast.add({ title: "Couldn’t update the task", description: e.message })

  const shown = jobs
    .filter((j) => j.status !== "cancelled" && (jobFilter === "all" || j.id === jobFilter))
    .map((j) => ({ job: j, tasks: j.tasks.filter((t) => (who === "all" || (who === "none" ? !t.assignee : t.assignee === who)) && (status === "all" || (status === "open" ? !t.done : t.done))) }))
    .filter((g) => g.tasks.length > 0)
  const all = jobs.flatMap((j) => j.tasks)
  const overdue = all.filter((t) => !t.done && t.dueDate && t.dueDate < today).length

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-[220px]"><Dropdown aria-label="Filter by job" value={jobFilter} onChange={setJobFilter} options={[{ value: "all", label: "All jobs" }, ...jobs.filter((j) => j.status !== "cancelled").map((j) => ({ value: j.id, label: `${j.customerName} · ${j.project}` }))]} /></div>
        <div className="w-[170px]"><Dropdown aria-label="Filter by assignee" value={who} onChange={setWho} options={[{ value: "all", label: "Everyone" }, { value: "none", label: "Unassigned" }, ...people.map((p) => ({ value: p, label: p }))]} /></div>
        <div className="w-[150px]"><Dropdown aria-label="Filter by status" value={status} onChange={setStatus} options={[{ value: "open", label: "Open" }, { value: "done", label: "Completed" }, { value: "all", label: "All tasks" }]} /></div>
        <p className="text-xs text-muted-foreground">{all.filter((t) => !t.done).length} open · {all.filter((t) => t.done).length} done{overdue > 0 && <span className="font-semibold text-destructive"> · {overdue} overdue</span>}</p>
        <Button className="ml-auto w-[150px]" onClick={() => setDialog({ jobId: "" })}>New task</Button>
      </div>

      {shown.length === 0 ? (
        <EmptyState title="No tasks match" description="Change the filters, or add a task to a job." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {shown.map(({ job, tasks }) => (
            <Card key={job.id} className="gap-0 p-5">
              <div className="flex items-center justify-between gap-3">
                <Link to={`/jobs/${job.id}`} className="text-sm font-semibold hover:underline">{job.customerName} · {job.project}</Link>
                <Button variant="secondary" size="sm" onClick={() => setDialog({ jobId: job.id })}>+ Task</Button>
              </div>
              <ul className="mt-4 divide-y divide-border">
                {tasks.map((t) => {
                  const late = !t.done && t.dueDate && t.dueDate < today
                  return (
                    <li key={t.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                      <Checkbox className="mt-0.5" checked={t.done} aria-label={`Mark “${t.title}” ${t.done ? "open" : "done"}`} onCheckedChange={() => toggle.mutate({ jobId: job.id, taskId: t.id }, { onError: fail })} />
                      <div className="min-w-0 flex-1">
                        <p className={cn("text-xs font-medium", t.done && "text-muted-foreground line-through")}>{t.title}</p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          {t.assignee && <Badge variant="neutral" className="h-5 text-[10px]">{t.assignee}</Badge>}
                          {t.dueDate && <Badge variant={late ? "destructive" : "neutral"} className="h-5 text-[10px]">{late ? "Overdue · " : "Due "}{dueLabel(t.dueDate)}</Badge>}
                          {t.priority === "high" && <Badge variant="warning" className="h-5 text-[10px]">High priority</Badge>}
                        </div>
                        {t.notes && <p className="mt-1.5 text-[11px] text-muted-foreground">{t.notes}</p>}
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <button type="button" aria-label={`Edit ${t.title}`} onClick={() => setDialog({ jobId: job.id, task: t })} className="grid size-7 cursor-pointer place-items-center rounded-md text-[10px] font-semibold outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">Edit</button>
                        <button type="button" aria-label={`Delete ${t.title}`} onClick={() => setDeleting({ job, task: t })} className="grid size-7 cursor-pointer place-items-center rounded-md outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"><Icon name="close" size={14} /></button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </Card>
          ))}
        </div>
      )}

      {dialog && <TaskDialog key={`${dialog.jobId}-${dialog.task?.id ?? "new"}`} state={dialog} jobs={jobs} onClose={() => setDialog(null)} />}
      <ConfirmDialog open={deleting !== null} onOpenChange={(o) => !o && setDeleting(null)} title="Delete this task?" description={deleting ? `“${deleting.task.title}” will be removed from ${deleting.job.customerName}’s job.` : ""} confirmLabel="Delete task" onConfirm={() => deleting && del.mutate({ jobId: deleting.job.id, taskId: deleting.task.id }, { onSuccess: () => toast.add({ title: "Task deleted." }), onError: fail })} />
    </div>
  )
}
