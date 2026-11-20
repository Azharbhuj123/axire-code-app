export type QuoteStatus = "draft" | "sent" | "viewed" | "accepted" | "negotiation" | "rejected" | "expired"

export const quoteStatusLabels: Record<QuoteStatus, string> = {
  draft: "Draft",
  sent: "Sent",
  viewed: "Viewed",
  accepted: "Accepted",
  negotiation: "Negotiation",
  rejected: "Rejected",
  expired: "Expired",
}

export const quoteTabs = [
  { value: "all", label: "All quotations" },
  { value: "draft", label: "Draft" },
  { value: "sent", label: "Sent" },
  { value: "viewed", label: "Viewed" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
  { value: "expired", label: "Expired" },
] as const

export type LineCategory = "materials" | "labor" | "other"

export interface QuoteLine {
  id: string
  description: string
  amount: number
  category?: LineCategory
  quantity?: number
  unitPrice?: number
}

export const projectTypes = ["Roof replacement", "Roof repair", "Roof inspection", "Gutters", "Siding", "Windows", "HVAC", "Other"] as const
export const propertyTypes = ["Single-family home", "Multi-family", "Commercial", "Townhome"] as const
export const urgencies = ["Standard", "Priority", "Emergency"] as const
export const inclusionOptions = ["Debris removal", "Permit handling", "Site cleanup", "Workmanship warranty", "Inspection report", "Material delivery"] as const
export const paymentTermsOptions = ["Due on receipt", "Net 7", "Net 14", "Net 30"] as const
export const paymentMethodOptions = ["Card", "Bank transfer", "Check", "Cash"] as const

export interface Quote {
  id: string
  number: string
  customerId: string | null
  customerName: string
  customerEmail: string
  address: string
  project: string
  description: string
  lines: QuoteLine[]
  discountPercent: number
  taxPercent: number
  taxNote: string
  depositPercent: number
  /** Details collected in the builder. All optional so older saved quotations still load. */
  customerPhone?: string
  validUntil?: string
  projectType?: string
  propertyType?: string
  urgency?: string
  requestedStart?: string
  accessNotes?: string
  inclusions?: string[]
  exclusions?: string
  internalNotes?: string
  crewSize?: number
  estimatedDays?: number
  discountReason?: string
  paymentTerms?: string
  paymentMethods?: string[]
  status: QuoteStatus
  /** ISO timestamp. */
  issuedAt: string
  updatedAt: string
}

export type NewQuoteInput = Omit<Quote, "id" | "number" | "issuedAt" | "updatedAt">

export interface QuoteTotals {
  subtotal: number
  discount: number
  tax: number
  total: number
  deposit: number
  balance: number
}

export function quoteTotals(q: Pick<Quote, "lines" | "discountPercent" | "taxPercent" | "depositPercent">): QuoteTotals {
  const subtotal = q.lines.reduce((n, l) => n + l.amount, 0)
  const discount = Math.round(subtotal * (q.discountPercent / 100))
  const taxable = subtotal - discount
  const tax = Math.round(taxable * (q.taxPercent / 100))
  const total = taxable + tax
  const deposit = Math.round(total * (q.depositPercent / 100))
  return { subtotal, discount, tax, total, deposit, balance: total - deposit }
}

export interface QuotesResponse {
  data: Quote[]
  summary: { total: number; pending: number; pendingValue: number; acceptedValue: number; acceptanceRate: number; awaiting: number; viewedRecently: number; drafts: number }
}
