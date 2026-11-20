export type LeadStage = "new" | "contacted" | "qualified" | "appointment" | "quotation" | "negotiation" | "won" | "lost"

export const leadStages: { id: LeadStage; label: string }[] = [
  { id: "new", label: "New lead" },
  { id: "contacted", label: "Contacted" },
  { id: "qualified", label: "Qualified" },
  { id: "appointment", label: "Appointment scheduled" },
  { id: "quotation", label: "Quotation sent" },
  { id: "negotiation", label: "Negotiation" },
  { id: "won", label: "Won" },
  { id: "lost", label: "Lost" },
]

export const stageLabel = (id: LeadStage) => leadStages.find((s) => s.id === id)?.label ?? id

export interface Lead {
  id: string
  name: string
  email: string
  phone: string
  stage: LeadStage
  estimatedValue: number
  service: string
  /** Short status chip shown on the card, e.g. "New", "Follow up today". */
  statusLabel: string
  priority: boolean
  /** Origin and recency, e.g. "AI call · 9:42 AM". */
  meta: string
  owner: string
  address: string
  requirements: string
  customerNotes: string
  timeline: { at: string; title: string; href?: string }[]
  nextVisit: { when: string; detail: string } | null
  draftQuoteId: string | null
  internalTask: string | null
}

/** GET /leads */
export interface LeadsResponse {
  data: Lead[]
  summary: { openPipelineValue: number; activeLeads: number; winRatePercent: number; newThisWeek: number }
}

export interface NewLeadInput {
  name: string
  email: string
  phone: string
  service: string
  estimatedValue: number
  source: string
}

export const leadSources = ["Google Ads", "Website", "Referral", "AI call", "Returning customer", "Google organic"]
