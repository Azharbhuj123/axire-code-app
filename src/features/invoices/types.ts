export type InvoiceStatus = "unpaid" | "partial" | "paid" | "overdue"
export type PaymentKind = "deposit" | "balance" | "refund"

export const invoiceStatusLabels: Record<InvoiceStatus, string> = { unpaid: "Unpaid", partial: "Partial", paid: "Paid", overdue: "Overdue" }

export interface InvoiceLine {
  id: string
  description: string
  amount: number
}

export interface Payment {
  id: string
  invoiceId: string
  kind: PaymentKind
  /** Positive for money received, negative for a refund. */
  amount: number
  /** ISO timestamp. */
  at: string
  note: string
  /** The payment a refund reverses. */
  refundOf?: string
}

export interface Invoice {
  id: string
  number: string
  customerId: string | null
  customerName: string
  project: string
  address: string
  quoteNumber: string | null
  lines: InvoiceLine[]
  total: number
  /** Share of the total collected up front (0–100). */
  depositPercent: number
  /** YYYY-MM-DD, the balance due date. */
  dueDate: string
  issuedAt: string
  payments: Payment[]
}

export type NewInvoiceInput = Pick<Invoice, "customerId" | "customerName" | "project" | "address" | "quoteNumber" | "lines" | "total" | "depositPercent" | "dueDate">

export interface Milestone {
  kind: "deposit" | "balance"
  percent: number
  amount: number
  payment?: Payment
  label: string
}

/** The payment still standing for a milestone (a refunded payment no longer counts). */
function activePayment(inv: Invoice, kind: PaymentKind) {
  return inv.payments.find((p) => p.kind === kind && !inv.payments.some((r) => r.refundOf === p.id))
}

export function milestones(inv: Invoice): Milestone[] {
  const deposit = Math.round(inv.total * (inv.depositPercent / 100))
  const out: Milestone[] = []
  if (deposit > 0) out.push({ kind: "deposit", percent: inv.depositPercent, amount: deposit, payment: activePayment(inv, "deposit"), label: "Deposit" })
  if (inv.total - deposit > 0) out.push({ kind: "balance", percent: 100 - inv.depositPercent, amount: inv.total - deposit, payment: activePayment(inv, "balance"), label: "Due on completion" })
  return out
}

export const paidTotal = (inv: Invoice) => inv.payments.reduce((n, p) => n + p.amount, 0)
export const balanceOf = (inv: Invoice) => inv.total - paidTotal(inv)

export function invoiceStatus(inv: Invoice, today: string): InvoiceStatus {
  const paid = paidTotal(inv)
  if (paid >= inv.total) return "paid"
  if (inv.dueDate < today) return "overdue"
  return paid > 0 ? "partial" : "unpaid"
}

export function summarize(list: Invoice[], today: string) {
  const status = (i: Invoice) => invoiceStatus(i, today)
  const open = list.filter((i) => status(i) !== "paid")
  const overdue = list.filter((i) => status(i) === "overdue")
  const partial = list.filter((i) => status(i) === "partial")
  return {
    collected: list.reduce((n, i) => n + paidTotal(i), 0),
    outstanding: open.reduce((n, i) => n + balanceOf(i), 0),
    openCount: open.length,
    overdueValue: overdue.reduce((n, i) => n + balanceOf(i), 0),
    overdueCount: overdue.length,
    partialValue: partial.reduce((n, i) => n + paidTotal(i), 0),
    partialFirst: partial[0]?.customerName,
  }
}
