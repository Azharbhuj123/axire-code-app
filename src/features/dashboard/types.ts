/** Contract for GET /dashboard/summary. Everything the dashboard shows comes from this one response. */
export interface DashboardSummary {
  metrics: {
    incomingCalls: { total: number; aiAnswered: number; escalated: number }
    newLeads: { count: number; deltaVsYesterday: number }
    appointmentsToday: { total: number; visits: number; phone: number; virtual: number }
    revenueThisMonth: { amount: number; deltaPercent: number; comparedTo: string }
  }
  aiSummary: { callsAnswered: number; leadsQualified: number; visitsBooked: number; hoursSaved: number }
  revenue: {
    /** e.g. "Collected revenue · November 2026" */
    subtitle: string
    total: number
    changePercent: number
    series: { label: string; value: number }[]
  }
  attention: AttentionItem[]
  upNext: { id: string; time: string; name: string; detail: string; kind?: "visit" | "phone" | "virtual" }[]
  pulse: {
    leadConversionPercent: number
    activeProjects: number
    outstanding: number
    pendingQuotes: number
    recentActivity: { text: string; ago: string } | null
  }
}

export interface AttentionItem {
  id: string
  kind: "quotations" | "invoices" | "calls"
  /** How many actions this row represents. */
  count: number
  title: string
  subtitle: string
  href: string
}
