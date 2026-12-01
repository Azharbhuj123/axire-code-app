/**
 * Customer lifecycle (Figma: Application architecture). Stages flagged `ownerControl`
 * are the moments where the owner decides: AI prepares and communicates, owners approve
 * scope, prices, terms and completion.
 */
export interface LifecycleStage {
  id: string
  title: string
  ownerControl?: boolean
}

export const customerLifecycle: LifecycleStage[] = [
  { id: "incoming-call", title: "Incoming call" },
  { id: "ai-qualification", title: "AI qualification" },
  { id: "lead-customer", title: "Lead & customer" },
  { id: "choose-appointment", title: "Choose appointment" },
  { id: "book-confirm", title: "Book & confirm" },
  { id: "owner-assesses", title: "Owner assesses", ownerControl: true },
  { id: "quotation-pricing", title: "Quotation & pricing", ownerControl: true },
  { id: "contract-signature", title: "Contract & signature" },
  { id: "agreed-deposit", title: "Agreed deposit" },
  { id: "schedule-job", title: "Schedule job" },
  { id: "track-progress", title: "Track progress" },
  { id: "owner-completes", title: "Owner completes", ownerControl: true },
  { id: "final-balance", title: "Final balance" },
  { id: "customer-review", title: "Customer review" },
]

/** Record chain. Each record keeps its transcript, source, owner, communications and activity timeline. */
export const dataRelationships = [
  "customer", "properties", "leads", "appointments", "quotations", "contracts", "invoices", "jobs", "reviews",
] as const

export type EntityName = (typeof dataRelationships)[number]
