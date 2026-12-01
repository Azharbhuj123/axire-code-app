import { ApiError } from "@/services/api/client"
import type { Invoice, NewInvoiceInput, Payment, PaymentKind } from "../types"
import { milestones } from "../types"

/** Sample invoices for the development demo session only (see get-invoices.ts). Saved in localStorage so the demo survives reloads. */
const STORE = "axire.demo.invoices"
const day = (offset: number) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}
const iso = (offset: number, h = 10) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  d.setHours(h, 0, 0, 0)
  return d.toISOString()
}
const roof = [
  { id: "l1", description: "Architectural shingles", amount: 7200 },
  { id: "l2", description: "Underlayment & materials", amount: 2400 },
  { id: "l3", description: "Installation labor", amount: 3200 },
]
const single = (project: string, total: number) => [{ id: "l1", description: project, amount: total - Math.round(total * 0.25) }, { id: "l2", description: "Labor & materials", amount: Math.round(total * 0.25) }].filter((l) => l.amount > 0)
const pay = (invoiceId: string, kind: PaymentKind, amount: number, offset: number): Payment => ({ id: `${invoiceId}-${kind}`, invoiceId, kind, amount, at: iso(offset), note: "Demo transaction" })

function inv(n: number, name: string, project: string, total: number, dueOffset: number, deposit: number, payments: ("deposit" | "balance")[], extra: Partial<Invoice> = {}): Invoice {
  const id = `inv-${n}`
  const depositAmount = Math.round(total * (deposit / 100))
  return {
    id,
    number: `INV-${n}`,
    customerId: null,
    customerName: name,
    project,
    address: "Austin, TX",
    quoteNumber: null,
    lines: single(project, total),
    total,
    depositPercent: deposit,
    dueDate: day(dueOffset),
    issuedAt: iso(-3),
    payments: payments.map((k) => pay(id, k, k === "deposit" ? depositAmount : total - depositAmount, k === "deposit" ? -1 : 0)),
    ...extra,
  }
}

const seed: Invoice[] = [
  inv(3042, "Sarah Miller", "Roof replacement", 12800, 6, 40, ["deposit"], { customerId: "c-sarah", address: "418 Oakridge Dr, Austin, TX 78745", lines: roof, quoteNumber: "Q-1042" }),
  inv(3041, "Olivia Chen", "Roof replacement", 12800, 0, 40, ["deposit", "balance"], { customerId: "c-olivia", lines: roof, quoteNumber: "Q-1041" }),
  inv(3040, "Daniel Brooks", "Leak repair", 2400, -9, 100, [], { customerId: "c-daniel" }),
  inv(3039, "Emma Thompson", "Gutter replacement", 8400, 4, 40, [], { customerId: "c-emma", quoteNumber: "Q-1040" }),
  inv(3038, "Isabella Moore", "Siding", 8900, -2, 40, ["deposit", "balance"]),
  inv(3037, "Mia Davis", "Window install", 7200, -3, 40, ["deposit", "balance"], { customerId: "c-mia", quoteNumber: "Q-1035" }),
  inv(3036, "Oliver Brown", "Roof inspection", 9800, 7, 40, [], { customerId: "c-oliver", quoteNumber: "Q-1039" }),
  inv(3035, "James Wilson", "HVAC upgrade", 15900, -6, 40, ["deposit", "balance"], { customerId: "c-james", quoteNumber: "Q-1033" }),
  inv(3034, "William Taylor", "Full roof", 18000, 10, 40, [], {}),
]

function load(): Invoice[] {
  try {
    const raw = localStorage.getItem(STORE)
    if (raw) return JSON.parse(raw) as Invoice[]
  } catch {
    /* fall back to the sample data */
  }
  return seed.map((i) => ({ ...i, payments: [...i.payments] }))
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
const clone = (i: Invoice): Invoice => ({ ...i, lines: i.lines.map((l) => ({ ...l })), payments: i.payments.map((p) => ({ ...p })) })
const find = (id: string) => {
  const found = db.find((x) => x.id === id || x.number === id)
  if (!found) throw new ApiError(404, "Invoice not found")
  return found
}

export async function listDemoInvoices() {
  await delay()
  return [...db].sort((a, b) => b.number.localeCompare(a.number)).map(clone)
}
export async function getDemoInvoice(id: string) {
  await delay()
  return clone(find(id))
}
export async function createDemoInvoice(input: NewInvoiceInput): Promise<Invoice> {
  await delay()
  const n = Math.max(3042, ...db.map((i) => Number(i.number.slice(4)))) + 1
  const invoice: Invoice = { ...input, id: `inv-${n}`, number: `INV-${n}`, issuedAt: new Date().toISOString(), payments: [] }
  db = [invoice, ...db]
  save()
  return clone(invoice)
}
export async function setDemoDeposit(id: string, depositPercent: number): Promise<Invoice> {
  await delay()
  const i = find(id)
  if (depositPercent < 0 || depositPercent > 100) throw new ApiError(422, "The deposit must be between 0 and 100%.")
  if (milestones(i).some((m) => m.payment)) throw new ApiError(409, "Milestones can’t change after a payment has been received.")
  i.depositPercent = depositPercent
  save()
  return clone(i)
}
export async function payDemoMilestone(id: string, kind: "deposit" | "balance"): Promise<Invoice> {
  await delay()
  const i = find(id)
  const m = milestones(i).find((x) => x.kind === kind)
  if (!m) throw new ApiError(404, "That milestone doesn’t exist on this invoice.")
  if (m.payment) throw new ApiError(409, "That milestone is already paid.")
  if (kind === "balance" && milestones(i).some((x) => x.kind === "deposit" && !x.payment)) throw new ApiError(409, "Collect the deposit first.")
  i.payments.push({ id: `${i.id}-${kind}-${Date.now().toString(36)}`, invoiceId: i.id, kind, amount: m.amount, at: new Date().toISOString(), note: "Demo transaction" })
  save()
  return clone(i)
}
export async function refundDemoPayment(invoiceId: string, paymentId: string, reason?: string): Promise<Invoice> {
  await delay()
  const i = find(invoiceId)
  const p = i.payments.find((x) => x.id === paymentId)
  if (!p || p.kind === "refund") throw new ApiError(404, "Payment not found")
  if (i.payments.some((r) => r.refundOf === p.id)) throw new ApiError(409, "That payment has already been refunded.")
  i.payments.push({ id: `${p.id}-refund`, invoiceId: i.id, kind: "refund", amount: -p.amount, at: new Date().toISOString(), note: reason?.trim() || "Demo refund", refundOf: p.id })
  save()
  return clone(i)
}
