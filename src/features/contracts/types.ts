export type ContractStatus = "draft" | "sent" | "viewed" | "signed"

export const contractStatusLabels: Record<ContractStatus, string> = {
  draft: "Draft",
  sent: "Sent · Awaiting signature",
  viewed: "Viewed · Awaiting signature",
  signed: "Signed",
}

export interface ContractEvent {
  id: string
  title: string
  detail: string
  /** ISO timestamp. */
  at: string
  done: boolean
}

export interface Contract {
  id: string
  number: string
  quoteNumber: string | null
  title: string
  customerName: string
  customerEmail: string
  address: string
  total: number
  depositPercent: number
  scope: string
  start: string
  completion: string
  status: ContractStatus
  signedName: string | null
  events: ContractEvent[]
}

export interface NewContractInput {
  quoteNumber: string | null
  title: string
  customerName: string
  customerEmail: string
  address: string
  total: number
  depositPercent: number
  scope: string
}

export type ContractAction = "remind" | "sign" | "send"

export interface ContractTemplate {
  id: string
  name: string
  description: string
  bestFor: string
  sections: string[]
  uses: number
  updated: string
}

export const contractTemplates: ContractTemplate[] = [
  { id: "t1", name: "Service agreement", description: "Scope, pricing, payment schedule and terms for a standard job.", bestFor: "Most residential jobs", sections: ["Scope of work", "Pricing & payments", "Schedule & terms", "Signatures"], uses: 38, updated: "Nov 12" },
  { id: "t2", name: "Roof replacement agreement", description: "Tear-off, materials, warranty and weather-delay terms.", bestFor: "Full roof replacements", sections: ["Scope & materials", "Warranty", "Weather delays", "Payment milestones", "Signatures"], uses: 21, updated: "Nov 8" },
  { id: "t3", name: "Maintenance plan", description: "Recurring inspections and priority scheduling.", bestFor: "Repeat customers", sections: ["Visit schedule", "Included services", "Annual pricing", "Renewal terms"], uses: 9, updated: "Oct 29" },
  { id: "t4", name: "Change order", description: "Written approval for added or changed work.", bestFor: "Scope changes mid-job", sections: ["What changed", "Price impact", "Schedule impact", "Approval"], uses: 14, updated: "Nov 3" },
]
