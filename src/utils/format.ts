const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })

/** $12,450 (whole dollars). */
export const formatCurrency = (amount: number) => usd.format(amount)

/** 18.6 → "18.6%" */
export const formatPercent = (value: number) => `${value}%`

/** 168 → "2m 48s", 45 → "45s" */
export function formatDuration(totalSeconds: number) {
  const s = Math.max(0, Math.round(totalSeconds))
  const m = Math.floor(s / 60)
  return m > 0 ? `${m}m ${String(s % 60).padStart(2, "0")}s` : `${s}s`
}

/** 24 → "00:24" */
export function formatTimer(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds))
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`
}

/** "09:42 AM" for an ISO timestamp, in the business timezone. */
export function formatClock(iso: string, timeZone: string) {
  try {
    return new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone }).format(new Date(iso))
  } catch {
    return new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }).format(new Date(iso))
  }
}

/** "Nov 20, 2026" */
export function formatDate(iso: string, timeZone: string) {
  try {
    return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone }).format(new Date(iso))
  } catch {
    return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(iso))
  }
}
