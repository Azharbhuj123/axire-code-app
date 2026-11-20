import type { DashboardSummary } from "../types"

/**
 * Sample dashboard for the development demo session only (see get-dashboard.ts). It is loaded with a
 * dynamic import behind `import.meta.env.DEV`, so production builds never contain it.
 */
export const demoDashboard: DashboardSummary = {
  metrics: {
    incomingCalls: { total: 48, aiAnswered: 46, escalated: 2 },
    newLeads: { count: 12, deltaVsYesterday: 3 },
    appointmentsToday: { total: 8, visits: 6, phone: 1, virtual: 1 },
    revenueThisMonth: { amount: 48250, deltaPercent: 18.6, comparedTo: "October" },
  },
  aiSummary: { callsAnswered: 46, leadsQualified: 9, visitsBooked: 6, hoursSaved: 3.8 },
  revenue: {
    subtitle: "Collected revenue · November 2026",
    total: 48250,
    changePercent: 18.6,
    series: [4200, 6300, 4800, 8250, 6150, 9300, 7800, 10650, 9600, 11850, 9750, 13500, 11700, 15000].map((value, i) => ({
      label: `Nov ${Math.round(1 + (i * 19) / 13)}`,
      value,
    })),
  },
  attention: [
    { id: "a1", kind: "quotations", count: 3, title: "3 quotations need approval", subtitle: "$18,600 in potential work", href: "/quotations" },
    { id: "a2", kind: "invoices", count: 1, title: "1 overdue invoice", subtitle: "Daniel Brooks · $2,400", href: "/invoices" },
    { id: "a3", kind: "calls", count: 1, title: "1 call needs a callback", subtitle: "Emergency leak · Sarah Miller", href: "/call-history" },
  ],
  upNext: [
    { id: "u1", time: "10:00", name: "Sarah Miller", detail: "Roof inspection · 418 Oakridge Dr", kind: "visit" },
    { id: "u2", time: "11:30", name: "James Wilson", detail: "HVAC consultation · Google Meet", kind: "virtual" },
    { id: "u3", time: "14:00", name: "Emma Thompson", detail: "Gutter replacement · Site visit", kind: "visit" },
  ],
  pulse: {
    leadConversionPercent: 28,
    activeProjects: 18,
    outstanding: 12450,
    pendingQuotes: 7,
    recentActivity: { text: "Olivia Chen accepted quotation Q-1041", ago: "8 min ago" },
  },
}
