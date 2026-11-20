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

export const contractTemplates = [
  { id: "t1", name: "Service agreement", description: "Scope, pricing, payment schedule and terms for a standard job." },
  { id: "t2", name: "Roof replacement agreement", description: "Tear-off, materials, warranty and weather-delay terms." },
  { id: "t3", name: "Maintenance plan", description: "Recurring inspections and priority scheduling." },
  { id: "t4", name: "Change order", description: "Written approval for added or changed work." },
] as const
