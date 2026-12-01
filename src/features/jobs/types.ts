export type JobStatus = "new" | "approved" | "scheduled" | "in_progress" | "completed" | "on_hold" | "cancelled"

export const jobStatusLabels: Record<JobStatus, string> = {
  new: "New",
  approved: "Approved",
  scheduled: "Scheduled",
  in_progress: "In progress",
  completed: "Completed",
  on_hold: "On hold",
  cancelled: "Cancelled",
}

export const boardColumns: JobStatus[] = ["approved", "scheduled", "in_progress", "completed"]
export const otherStates: JobStatus[] = ["new", "on_hold", "cancelled"]

export type TaskPriority = "low" | "normal" | "high"

export interface JobTask {
  id: string
  title: string
  done: boolean
  assignee?: string
  /** YYYY-MM-DD */
  dueDate?: string
  priority?: TaskPriority
  notes?: string
}

export interface TaskInput {
  title: string
  assignee: string
  dueDate: string
  priority: TaskPriority
  notes: string
}

export interface Job {
  id: string
  number: string
  customerId: string | null
  customerName: string
  project: string
  address: string
  value: number
  status: JobStatus
  /** YYYY-MM-DD, or "" when not scheduled yet. */
  startDate: string
  endDate: string
  team: string[]
  /** Crew shown on the board, e.g. "Crew A". */
  crew: string
  quoteNumber: string | null
  contractNumber: string | null
  invoiceId: string | null
  /** e.g. "40% deposit received". */
  note: string
  tasks: JobTask[]
}

export type NewJobInput = Pick<Job, "customerName" | "project" | "address" | "value" | "startDate" | "endDate" | "crew" | "team">

export const defaultTasks = ["Confirm access & protect landscaping", "Remove shingles & inspect decking", "Install underlayment, shingles & flashing", "Complete cleanup & quality inspection", "Owner completion approval"]

export const progressOf = (j: Job) => (j.tasks.length ? Math.round((j.tasks.filter((t) => t.done).length / j.tasks.length) * 100) : 0)

const fmt = (ymd: string, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", opts).format(new Date(`${ymd}T12:00:00`))

/** "Nov 24–27, 2026" */
export function dateRange(start: string, end: string) {
  if (!start) return "Not scheduled yet"
  if (!end || end === start) return fmt(start, { month: "short", day: "numeric", year: "numeric" })
  const a = new Date(`${start}T12:00:00`)
  const b = new Date(`${end}T12:00:00`)
  return a.getMonth() === b.getMonth() ? `${fmt(start, { month: "short", day: "numeric" })}–${b.getDate()}, ${b.getFullYear()}` : `${fmt(start, { month: "short", day: "numeric" })} – ${fmt(end, { month: "short", day: "numeric", year: "numeric" })}`
}
export const shortDay = (ymd: string) => (ymd ? fmt(ymd, { month: "short", day: "numeric" }) : "")
