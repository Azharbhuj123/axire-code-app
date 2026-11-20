import { ApiError } from "@/services/api/client"
import type { NewTicketInput, Ticket } from "../types"

/** Sample support requests for the development demo session only (see get-support.ts). Saved in localStorage. */
const STORE = "axire.demo.tickets"
const ago = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString()
const seed: Ticket[] = [
  { id: "T-1001", subject: "Can I change the AI greeting for after hours?", category: "AI receptionist", priority: "normal", status: "resolved", createdAt: ago(52), replies: [{ from: "you", text: "Can I change the AI greeting for after hours?", at: ago(52) }, { from: "support", text: "Yes — in Agent configuration, open Hours & after-hours handling and edit the after-hours message. Let us know if anything looks off.", at: ago(50) }] },
]
function load(): Ticket[] {
  try {
    const raw = localStorage.getItem(STORE)
    if (raw) return JSON.parse(raw) as Ticket[]
  } catch {
    /* fall back to the sample data */
  }
  return seed
}
let db = load()
const save = () => {
  try {
    localStorage.setItem(STORE, JSON.stringify(db))
  } catch {
    /* storage unavailable */
  }
}
const delay = () => new Promise((r) => setTimeout(r, 200))
const copy = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T

export async function listDemoTickets() { await delay(); return copy(db).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) }
export async function createDemoTicket(input: NewTicketInput): Promise<Ticket> {
  await delay()
  if (input.subject.trim().length < 4) throw new ApiError(422, "Give your request a short subject.")
  if (input.message.trim().length < 10) throw new ApiError(422, "Tell us a little more so we can help — at least 10 characters.")
  const n = Math.max(1000, ...db.map((t) => Number(t.id.slice(2)))) + 1
  const now = new Date().toISOString()
  const ticket: Ticket = {
    id: `T-${n}`, subject: input.subject.trim(), category: input.category, priority: input.priority, status: "open", createdAt: now,
    replies: [{ from: "you", text: input.message.trim(), at: now }, { from: "support", text: `Thanks — we’ve got this. A person replies within ${input.priority === "high" ? "1 business hour" : "4 business hours"}. (Automatic confirmation · demo)`, at: now }],
  }
  db = [ticket, ...db]
  save()
  return copy(ticket)
}
export async function replyDemoTicket(id: string, text: string): Promise<Ticket> {
  await delay()
  const t = db.find((x) => x.id === id)
  if (!t) throw new ApiError(404, "Request not found")
  if (text.trim().length < 2) throw new ApiError(422, "Write a reply first.")
  t.replies.push({ from: "you", text: text.trim(), at: new Date().toISOString() })
  if (t.status === "resolved") t.status = "open"
  save()
  return copy(t)
}
export async function resolveDemoTicket(id: string): Promise<Ticket> {
  await delay()
  const t = db.find((x) => x.id === id)
  if (!t) throw new ApiError(404, "Request not found")
  t.status = "resolved"
  save()
  return copy(t)
}
