import { ApiError } from "@/services/api/client"
import type { FollowUp, Workflow, WorkflowRun, WorkflowStatus, WorkflowStep } from "../types"

/** Sample automations for the development demo session only (see get-automations.ts). Saved in localStorage so the demo survives reloads. */
const STORE = "axire.demo.automations.v2"
const iso = (offsetHours: number) => new Date(Date.now() + offsetHours * 3_600_000).toISOString()

const quoteSteps = (): WorkflowStep[] => [
  { id: "s1", kind: "trigger", title: "Quotation sent", detail: "Starts when a quote is delivered" },
  { id: "s2", kind: "condition", title: "Still awaiting a response?", detail: "Status is not accepted or rejected" },
  { id: "s3", kind: "action", title: "Send a friendly reminder", detail: "Email · Personalized quote link", sendTo: "Customer email", subject: "A quick follow-up on your quotation", message: "Hi {{first_name}}, just checking in on quotation {{quote_number}}. Happy to answer any questions or adjust the scope.", stopIfAccepted: true },
  { id: "s4", kind: "delay", title: "Wait 2 business days", detail: "Respects business hours & timezone" },
  { id: "s5", kind: "next", title: "Notify the owner", detail: "Create a task for Alex Morgan" },
]
const simple = (trigger: string, action: string): WorkflowStep[] => [
  { id: "s1", kind: "trigger", title: trigger, detail: "Starts automatically" },
  { id: "s2", kind: "condition", title: "Is the customer reachable?", detail: "Has a valid email or phone number" },
  { id: "s3", kind: "action", title: action, detail: "Email · Personalized", sendTo: "Customer email", subject: action, message: "Hi {{first_name}}, thanks for choosing Evergreen Home Services. We’re here if you need anything.", stopIfAccepted: false },
  { id: "s4", kind: "delay", title: "Wait 1 business day", detail: "Respects business hours & timezone" },
  { id: "s5", kind: "next", title: "Notify the owner", detail: "Create a task for Alex Morgan" },
]
const wf = (id: string, name: string, status: WorkflowStatus, note: string, steps: WorkflowStep[]): Workflow => ({ id, name, status, note, steps })

const seed: Workflow[] = [
  wf("w-missed", "Missed-call follow-up", "active", "Demo", simple("Call missed", "Send a text-back")),
  wf("w-lead", "New-lead confirmation", "active", "Demo", simple("New lead created", "Send a confirmation")),
  wf("w-appt", "Appointment reminders", "active", "Demo", simple("Appointment booked", "Send a reminder")),
  wf("w-quote", "Quotation follow-up", "active", "Demo", quoteSteps()),
  wf("w-contract", "Unsigned-contract reminder", "paused", "", simple("Contract sent", "Remind to sign")),
  wf("w-invoice", "Unpaid-invoice reminder", "failed", "Provider disconnected", simple("Invoice overdue", "Send a payment reminder")),
  wf("w-jobstart", "Job-start notification", "active", "Demo", simple("Job scheduled", "Notify the customer")),
  wf("w-jobdone", "Job-completion notification", "draft", "", simple("Job completed", "Send a thank-you")),
  wf("w-review", "Customer review request", "active", "Demo", simple("Final payment received", "Request a review")),
]

const seedRuns: WorkflowRun[] = [
  { id: "r-1", workflowId: "w-quote", workflowName: "Quotation follow-up", at: iso(-3), status: "success", log: [{ ok: true, text: "Trigger received · Q-1042 sent" }, { ok: true, text: "Condition passed · Still awaiting a response" }, { ok: true, text: "Action completed · Reminder emailed to Sarah Miller (demo)" }, { ok: true, text: "Delay finished · Waited 2 business days" }, { ok: true, text: "Next action · Task created for Alex Morgan" }] },
  { id: "r-2", workflowId: "w-invoice", workflowName: "Unpaid-invoice reminder", at: iso(-20), status: "failed", log: [{ ok: true, text: "Trigger received · INV-3040 overdue" }, { ok: true, text: "Condition passed · Balance outstanding" }, { ok: false, text: "Action failed · Email provider disconnected" }] },
  { id: "r-3", workflowId: "w-review", workflowName: "Customer review request", at: iso(-30), status: "success", log: [{ ok: true, text: "Trigger received · Final payment for INV-3041" }, { ok: true, text: "Action completed · Review request queued for Olivia Chen (demo)" }] },
]
const seedFollowUps: FollowUp[] = [
  { id: "f-1", workflowName: "Quotation follow-up", customer: "Emma Thompson", subject: "A quick follow-up on your quotation", sendAt: iso(26), status: "scheduled" },
  { id: "f-2", workflowName: "Appointment reminders", customer: "Oliver Brown", subject: "Your visit is tomorrow", sendAt: iso(14), status: "scheduled" },
  { id: "f-3", workflowName: "Quotation follow-up", customer: "William Taylor", subject: "A quick follow-up on your quotation", sendAt: iso(50), status: "scheduled" },
]

interface Db { workflows: Workflow[]; runs: WorkflowRun[]; followUps: FollowUp[] }
function load(): Db {
  try {
    const raw = localStorage.getItem(STORE)
    if (raw) return JSON.parse(raw) as Db
  } catch {
    /* fall back to the sample data */
  }
  return { workflows: seed, runs: seedRuns, followUps: seedFollowUps }
}
const db = load()
const save = () => {
  try {
    localStorage.setItem(STORE, JSON.stringify(db))
  } catch {
    /* storage unavailable: changes last for this session only */
  }
}
const delay = () => new Promise((r) => setTimeout(r, 160))
const copy = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T

export async function listDemoWorkflows() { await delay(); return copy(db.workflows) }
export async function listDemoRuns() { await delay(); return copy(db.runs).sort((a, b) => b.at.localeCompare(a.at)) }
export async function getDemoRun(id: string) { await delay(); const r = db.runs.find((x) => x.id === id); if (!r) throw new ApiError(404, "Run not found"); return copy(r) }
export async function listDemoFollowUps() { await delay(); return copy(db.followUps).sort((a, b) => a.sendAt.localeCompare(b.sendAt)) }

export async function saveDemoWorkflow(id: string, patch: Partial<Pick<Workflow, "status" | "steps" | "name">>): Promise<Workflow> {
  await delay()
  const w = db.workflows.find((x) => x.id === id)
  if (!w) throw new ApiError(404, "Workflow not found")
  if (patch.status === "active" && w.status === "failed") throw new ApiError(409, "Reconnect the email provider before turning this workflow on.")
  Object.assign(w, patch)
  if (patch.status && patch.status !== "failed") w.note = patch.status === "active" ? "Demo" : ""
  save()
  return copy(w)
}
export async function runDemoWorkflow(id: string): Promise<WorkflowRun> {
  await delay()
  const w = db.workflows.find((x) => x.id === id)
  if (!w) throw new ApiError(404, "Workflow not found")
  const fails = w.status === "failed"
  const run: WorkflowRun = {
    id: `r-${Date.now().toString(36)}`, workflowId: w.id, workflowName: w.name, at: new Date().toISOString(), status: fails ? "failed" : "success",
    log: w.steps.map((s, i) => (fails && s.kind === "action" ? { ok: false, text: `${s.title} · Email provider disconnected` } : { ok: !(fails && i > 1), text: `${s.kind === "trigger" ? "Trigger received" : s.kind === "condition" ? "Condition passed" : s.kind === "delay" ? "Delay finished" : s.kind === "next" ? "Next action" : "Action completed"} · ${s.title}` })).slice(0, fails ? w.steps.findIndex((s) => s.kind === "action") + 1 || undefined : undefined),
  }
  db.runs.unshift(run)
  save()
  return copy(run)
}
export async function cancelDemoFollowUp(id: string): Promise<FollowUp> {
  await delay()
  const f = db.followUps.find((x) => x.id === id)
  if (!f) throw new ApiError(404, "Follow-up not found")
  f.status = "cancelled"
  save()
  return copy(f)
}
