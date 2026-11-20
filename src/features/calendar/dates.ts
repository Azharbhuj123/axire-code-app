/** Calendar-date helpers. Dates are "YYYY-MM-DD" strings; they never go through a timezone conversion. */

const pad = (n: number) => String(n).padStart(2, "0")

export const toDate = (ymd: string) => {
  const [y, m, d] = ymd.split("-").map(Number)
  return new Date(y, m - 1, d, 12)
}
export const toYmd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const isYmd = (s: string | null): s is string => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(toDate(s).getTime())

/** Today's date in the given IANA timezone. */
export function todayIn(timeZone: string) {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date())
  } catch {
    return toYmd(new Date())
  }
}

export const addDays = (ymd: string, n: number) => {
  const d = toDate(ymd)
  d.setDate(d.getDate() + n)
  return toYmd(d)
}

/** Monday of the week containing the date. */
export const startOfWeek = (ymd: string) => {
  const d = toDate(ymd)
  return addDays(ymd, -((d.getDay() + 6) % 7))
}

export const startOfMonth = (ymd: string) => `${ymd.slice(0, 7)}-01`
export const addMonths = (ymd: string, n: number) => {
  const d = toDate(startOfMonth(ymd))
  d.setMonth(d.getMonth() + n)
  return toYmd(d)
}

/** The 6 Monday-first weeks shown for a month grid. */
export const monthGrid = (ymd: string) => {
  const first = startOfWeek(startOfMonth(ymd))
  return Array.from({ length: 42 }, (_, i) => addDays(first, i))
}

const fmt = (opts: Intl.DateTimeFormatOptions) => (ymd: string) => new Intl.DateTimeFormat("en-US", opts).format(toDate(ymd))
export const fmtLong = fmt({ weekday: "long", month: "long", day: "numeric" })
export const fmtMedium = fmt({ weekday: "long", month: "short", day: "numeric", year: "numeric" })
export const fmtWeekday = (ymd: string) => `${new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(toDate(ymd))} ${toDate(ymd).getDate()}`
export const fmtMonthYear = fmt({ month: "long", year: "numeric" })
export const fmtShort = fmt({ month: "short", day: "numeric", year: "numeric" })

export function weekLabel(start: string) {
  const end = addDays(start, 6)
  const s = toDate(start)
  const e = toDate(end)
  const month = (d: Date) => new Intl.DateTimeFormat("en-US", { month: "long" }).format(d)
  return s.getMonth() === e.getMonth()
    ? `${month(s)} ${s.getDate()} – ${e.getDate()}, ${e.getFullYear()}`
    : `${month(s)} ${s.getDate()} – ${month(e)} ${e.getDate()}, ${e.getFullYear()}`
}

/** 600 → "10:00 AM" */
export function fmtMinutes(total: number) {
  const h = Math.floor(total / 60)
  const m = total % 60
  return `${h % 12 === 0 ? 12 : h % 12}:${pad(m)} ${h < 12 ? "AM" : "PM"}`
}

/** 600, 690 → "10:00–11:30 AM" */
export function fmtRange(start: number, end: number) {
  const a = fmtMinutes(start)
  const b = fmtMinutes(end)
  return a.slice(-2) === b.slice(-2) ? `${a.slice(0, -3)}–${b}` : `${a}–${b}`
}

export function tzAbbreviation(timeZone: string) {
  try {
    return new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "short" }).formatToParts(new Date()).find((p) => p.type === "timeZoneName")?.value ?? timeZone
  } catch {
    return timeZone
  }
}
