import { ApiError } from "@/services/api/client"
import type { Job, JobStatus, NewJobInput, TaskInput } from "../types"
import { defaultTasks } from "../types"

/** Sample jobs for the development demo session only (see get-jobs.ts). Saved in localStorage so the demo survives reloads. */
const STORE = "axire.demo.jobs"
const day = (offset: number) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}
const tasks = (done: number) => defaultTasks.map((title, i) => ({ id: `t${i}`, title, done: i < done }))

function job(n: number, name: string, project: string, value: number, status: JobStatus, start: number | null, len: number, crew: string, done: number, extra: Partial<Job> = {}): Job {
  return {
    id: `j-${n}`,
    number: `JOB-${n}`,
    customerId: null,
    customerName: name,
    project,
    address: "Austin, TX",
    value,
    status,
    startDate: start === null ? "" : day(start),
    endDate: start === null ? "" : day(start + len),
    team: ["Alex Morgan", "Jamie Lee"],
    crew,
    quoteNumber: null,
    contractNumber: null,
    invoiceId: null,
    note: "",
    tasks: tasks(done),
    ...extra,
  }
}

const seed: Job[] = [
  job(4042, "Sarah Miller", "Roof replacement", 12800, "scheduled", 3, 3, "Crew A", 0, { customerId: "c-sarah", address: "418 Oakridge Dr, Austin, TX 78745", team: ["Alex Morgan", "Jamie Lee", "Sam Rivera"], quoteNumber: "Q-1042", contractNumber: "C-2042", invoiceId: "inv-3042", note: "40% deposit received" }),
  job(4043, "Noah Williams", "Gutter repair", 4600, "approved", null, 0, "", 0, { note: "Contract signed" }),
  job(4044, "Mia Chen", "Siding repair", 6200, "approved", null, 0, "", 0, { note: "Awaiting deposit" }),
  job(4045, "Oliver Brown", "Roof inspection", 9800, "scheduled", 2, 0, "Alex + Jamie", 0, { customerId: "c-oliver", quoteNumber: "Q-1039", invoiceId: "inv-3036" }),
  job(4046, "Ava Robinson", "Roof repair", 14000, "scheduled", 3, 1, "Crew B", 0),
  job(4041, "Olivia Chen", "Roof replacement", 12800, "in_progress", -3, 3, "Crew A", 3, { customerId: "c-olivia", quoteNumber: "Q-1041", contractNumber: "C-2041", invoiceId: "inv-3041", note: "Contract signed" }),
  job(4040, "Emma Thompson", "Gutter replacement", 8400, "in_progress", -2, 4, "Crew C", 2, { customerId: "c-emma", quoteNumber: "Q-1040", invoiceId: "inv-3039" }),
  job(4039, "Isabella Moore", "Gutter system", 8900, "completed", -8, 3, "Crew B", 5, { invoiceId: "inv-3038" }),
  job(4038, "Mia Davis", "Roof repair", 7200, "completed", -9, 2, "Crew A", 5, { customerId: "c-mia", invoiceId: "inv-3037" }),
  job(4047, "Henry Thomas", "Window install", 5400, "new", null, 0, "", 0),
  job(4048, "Lucas Martin", "Roof repair", 8500, "new", null, 0, "", 0),
  job(4049, "William Taylor", "Full roof", 18000, "on_hold", null, 0, "", 1, { note: "Waiting on permit" }),
]

function load(): Job[] {
  try {
    const raw = localStorage.getItem(STORE)
    if (raw) return JSON.parse(raw) as Job[]
  } catch {
    /* fall back to the sample data */
  }
  return seed.map((j) => ({ ...j, tasks: j.tasks.map((t) => ({ ...t })) }))
}
let db = load()
const save = () => {
  try {
    localStorage.setItem(STORE, JSON.stringify(db))
  } catch {
    /* storage unavailable: changes last for this session only */
  }
}
const delay = () => new Promise((r) => setTimeout(r, 180))
const clone = (j: Job): Job => ({ ...j, team: [...j.team], tasks: j.tasks.map((t) => ({ ...t })) })
const find = (id: string) => {
  const j = db.find((x) => x.id === id || x.number === id)
  if (!j) throw new ApiError(404, "Job not found")
  return j
}

export async function listDemoJobs() {
  await delay()
  return db.map(clone)
}
export async function getDemoJob(id: string) {
  await delay()
  return clone(find(id))
}
export async function createDemoJob(input: NewJobInput): Promise<Job> {
  await delay()
  const n = Math.max(4042, ...db.map((j) => Number(j.number.slice(4)))) + 1
  const j: Job = {
    ...input, id: `j-${n}`, number: `JOB-${n}`, customerId: null, status: input.startDate ? "scheduled" : "new", quoteNumber: null, contractNumber: null, invoiceId: null, note: "",
    tasks: defaultTasks.map((title, i) => ({ id: `t${i}`, title, done: false })),
  }
  db = [j, ...db]
  save()
  return clone(j)
}
export async function toggleDemoTask(jobId: string, taskId: string): Promise<Job> {
  await delay()
  const j = find(jobId)
  if (j.status === "completed" || j.status === "cancelled") throw new ApiError(409, "This job is closed.")
  const t = j.tasks.find((x) => x.id === taskId)
  if (!t) throw new ApiError(404, "Task not found")
  t.done = !t.done
  if (j.status === "scheduled" && j.tasks.some((x) => x.done)) j.status = "in_progress"
  save()
  return clone(j)
}
export async function setDemoJobStatus(jobId: string, status: JobStatus): Promise<Job> {
  await delay()
  const j = find(jobId)
  j.status = status
  if (status === "completed") j.tasks.forEach((t) => (t.done = true))
  save()
  return clone(j)
}

function openJob(jobId: string) {
  const j = find(jobId)
  if (j.status === "cancelled") throw new ApiError(409, "This job is cancelled.")
  return j
}
function checkTask(input: { title: string }) {
  if (input.title.trim().length < 3) throw new ApiError(422, "Give the task a short title.")
}
export async function addDemoTask(jobId: string, input: TaskInput): Promise<Job> {
  await delay()
  const j = openJob(jobId)
  checkTask(input)
  j.tasks.push({ id: `t-${Date.now().toString(36)}`, title: input.title.trim(), done: false, assignee: input.assignee, dueDate: input.dueDate, priority: input.priority, notes: input.notes })
  if (j.status === "completed") j.status = "in_progress"
  save()
  return clone(j)
}
export async function updateDemoTask(jobId: string, taskId: string, patch: Partial<TaskInput>): Promise<Job> {
  await delay()
  const j = openJob(jobId)
  const t = j.tasks.find((x) => x.id === taskId)
  if (!t) throw new ApiError(404, "Task not found")
  if (patch.title !== undefined) checkTask({ title: patch.title })
  Object.assign(t, patch, patch.title !== undefined ? { title: patch.title.trim() } : {})
  save()
  return clone(j)
}
export async function deleteDemoTask(jobId: string, taskId: string): Promise<Job> {
  await delay()
  const j = openJob(jobId)
  if (!j.tasks.some((x) => x.id === taskId)) throw new ApiError(404, "Task not found")
  j.tasks = j.tasks.filter((x) => x.id !== taskId)
  save()
  return clone(j)
}
