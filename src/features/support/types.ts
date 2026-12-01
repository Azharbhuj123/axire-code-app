export type TicketStatus = "open" | "pending" | "resolved"
export type TicketPriority = "normal" | "high"

export interface TicketReply {
  from: "you" | "support"
  text: string
  /** ISO timestamp. */
  at: string
}

export interface Ticket {
  id: string
  subject: string
  category: string
  priority: TicketPriority
  status: TicketStatus
  createdAt: string
  replies: TicketReply[]
}

export interface NewTicketInput {
  subject: string
  category: string
  priority: TicketPriority
  message: string
}

export const ticketCategories = ["Question about the platform", "Something isn’t working", "Billing or plan", "AI receptionist", "Integrations", "Feature request"]
