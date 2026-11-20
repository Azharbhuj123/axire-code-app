import type { AnalyticsData, AnalyticsRange } from "../types"

/** Sample analytics for the development demo session only (see get-analytics.ts). */
const scale: Record<AnalyticsRange, number> = { month: 1, "30": 1.15, "7": 0.3 }
const labels: Record<AnalyticsRange, string> = { month: "November", "30": "Last 30 days", "7": "Last 7 days" }
const base = [4200, 6300, 4800, 8250, 6150, 9300, 7800, 10650, 9600, 11850, 9750, 13500, 11700, 15000]

export async function getDemoAnalytics(range: AnalyticsRange): Promise<AnalyticsData> {
  await new Promise((r) => setTimeout(r, 200))
  const k = scale[range]
  const n = range === "7" ? 7 : 14
  const src = range === "7" ? base.slice(-7) : base
  return {
    label: labels[range],
    kpis: { revenue: Math.round(48250 * k), revenueDelta: 18.6, conversion: 28, conversionDelta: 4.2, acceptance: 68, acceptanceDelta: 8.1, avgProject: 6450, avgProjectDelta: 12.4 },
    series: src.slice(0, n).map((v, i) => ({ label: range === "7" ? `Day ${i + 1}` : `Nov ${Math.round(1 + (i * 19) / 13)}`, current: Math.round(v * (range === "7" ? 1 : k)), previous: Math.round(v * 0.72) })),
    sources: [
      { name: "Google Ads", leads: Math.round(38 * k) },
      { name: "Website", leads: Math.round(25 * k) },
      { name: "Referrals", leads: Math.round(18 * k) },
      { name: "Returning customers", leads: Math.round(9 * k) },
    ],
    ai: { answered: Math.round(46 * k), incoming: Math.round(48 * k), booked: Math.round(6 * k), qualified: Math.round(9 * k), onTime: Math.round(23 * Math.min(k, 1)), completed: Math.round(25 * Math.min(k, 1)), escalated: Math.round(2 * k), hoursSaved: Math.round(76 * k) },
    retention: 75,
    outstanding: 12450,
  }
}
