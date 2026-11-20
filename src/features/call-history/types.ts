export type CallHandler = "ai" | "owner" | "missed"

export interface CallRecord {
  id: string
  callerName: string
  phone: string
  /** ISO timestamp. */
  startedAt: string
  durationSeconds: number
  handledBy: CallHandler
  source: string
  outcome: string
  recording: "available" | "none"
}

export interface CallsSummary {
  total: number
  aiAnswered: number
  escalated: number
  missed: number
  averageDurationSeconds: number
  leadsQualified: number
}

/** GET /calls */
export interface CallsPage {
  data: CallRecord[]
  /** Matches for the current filters, for paging. */
  total: number
  /** Totals for the selected date range, ignoring the other filters. */
  summary: CallsSummary
}

export type CallDateRange = "today" | "yesterday" | "week"

export interface CallsQuery {
  status: "all" | CallHandler
  date: CallDateRange
  source: string
  outcome: string
  search: string
  page: number
  pageSize: number
}

export interface TranscriptLine {
  /** mm:ss from the start of the call. */
  at: string
  speaker: "ai" | "caller"
  text: string
}

/** GET /calls/:id */
export interface CallDetail extends CallRecord {
  agentName: string
  summary: { headline: string; body: string; service: string; urgency: string; property: string; nextAction: string }
  transcript: TranscriptLine[]
}

export const handledByLabel: Record<CallHandler, string> = { ai: "AI answered", owner: "Owner escalation", missed: "Missed" }

export const statusTabs: { value: CallsQuery["status"]; label: string }[] = [
  { value: "all", label: "All calls" },
  { value: "ai", label: "AI answered" },
  { value: "owner", label: "Escalated" },
  { value: "missed", label: "Missed" },
]

export const dateOptions: { value: CallDateRange; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "week", label: "Last 7 days" },
]

export const sourceOptions = ["Google Ads", "Website", "Referral", "Returning customer", "Google organic"]
export const outcomeOptions = ["Visit booked", "Qualified lead", "Callback needed", "Quote requested", "Information given"]
