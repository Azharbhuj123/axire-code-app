export type AnalyticsRange = "month" | "30" | "7"

export interface AnalyticsData {
  label: string
  kpis: { revenue: number; revenueDelta: number; conversion: number; conversionDelta: number; acceptance: number; acceptanceDelta: number; avgProject: number; avgProjectDelta: number }
  series: { label: string; current: number; previous: number }[]
  sources: { name: string; leads: number }[]
  ai: { answered: number; incoming: number; booked: number; qualified: number; onTime: number; completed: number; escalated: number; hoursSaved: number }
  retention: number
  outstanding: number
}

export const rangeOptions = [
  { value: "month", label: "This month" },
  { value: "30", label: "Last 30 days" },
  { value: "7", label: "Last 7 days" },
]

export interface ReportDef {
  id: string
  name: string
  range: string
  includes: string
  format: string
  csv: boolean
}

export const reports: ReportDef[] = [
  { id: "perf", name: "Monthly business performance", range: "Nov 1–20, 2026", includes: "Revenue, leads, jobs", format: "PDF / CSV preview", csv: true },
  { id: "ai", name: "AI receptionist effectiveness", range: "Nov 1–20, 2026", includes: "Calls, bookings, escalations", format: "PDF preview", csv: false },
  { id: "cash", name: "Cash-flow overview", range: "Nov 1–20, 2026", includes: "Invoices, payments, overdue", format: "CSV preview", csv: true },
]
