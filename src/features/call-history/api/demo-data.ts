import type { CallDetail, CallRecord, CallsPage, CallsQuery, CallsSummary, TranscriptLine } from "../types"

/**
 * Sample calls for the development demo session only (see get-calls.ts). Loaded with a dynamic import
 * behind `import.meta.env.DEV`, so production builds never contain it.
 */

const sources = ["Google Ads", "Website", "Referral", "Returning customer", "Google organic"]
const outcomes = ["Visit booked", "Qualified lead", "Quote requested", "Information given"]
const people = [
  "Sarah Miller", "James Wilson", "Daniel Brooks", "Olivia Chen", "Emma Thompson", "Noah Williams", "Sofia Garcia", "Liam Anderson",
  "Ava Martinez", "Ethan Clark", "Mia Robinson", "Lucas Lewis", "Isabella Walker", "Mason Hall", "Amelia Young", "Logan King",
  "Harper Wright", "Elijah Scott", "Evelyn Green", "Oliver Baker", "Abigail Adams", "Henry Nelson", "Emily Hill", "Jack Rivera",
]

// The first eight mirror the design; the rest are generated with a fixed pattern so the data is stable.
const head: [string, string, string, number, string, string, CallRecord["handledBy"], boolean][] = [
  ["Sarah Miller", "+1 (512) 555-0183", "09:42", 168, "Google Ads", "Visit booked", "ai", true],
  ["James Wilson", "+1 (512) 555-0196", "09:28", 192, "Website", "Qualified lead", "ai", true],
  ["Daniel Brooks", "+1 (512) 555-0124", "09:15", 96, "Referral", "Callback needed", "owner", true],
  ["Olivia Chen", "+1 (512) 555-0168", "09:03", 125, "Returning customer", "Quote requested", "ai", true],
  ["Emma Thompson", "+1 (512) 555-0115", "08:48", 250, "Google organic", "Visit booked", "ai", true],
  ["Noah Williams", "+1 (512) 555-0128", "08:32", 114, "Website", "Qualified lead", "ai", true],
  ["Sofia Garcia", "+1 (512) 555-0177", "08:19", 152, "Referral", "Information given", "ai", false],
  ["Liam Anderson", "+1 (512) 555-0132", "08:05", 181, "Google Ads", "Visit booked", "ai", true],
]

function at(dayOffset: number, hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number)
  const d = new Date()
  d.setDate(d.getDate() - dayOffset)
  d.setHours(h, m, 0, 0)
  return d.toISOString()
}

function build(): CallRecord[] {
  const records: CallRecord[] = []
  head.forEach(([name, phone, time, dur, source, outcome, handledBy, rec], i) => {
    records.push({ id: `c-${i}`, callerName: name, phone, startedAt: at(0, time), durationSeconds: dur, handledBy, source, outcome, recording: rec ? "available" : "none" })
  })
  // 40 more today (47 AI answered + 1 more escalation overall), then 30 on earlier days.
  for (let i = 8; i < 48; i++) {
    const minutes = 7 * 60 + 55 - (i - 8) * 11
    const hh = String(Math.max(0, Math.floor(minutes / 60))).padStart(2, "0")
    const mm = String(((minutes % 60) + 60) % 60).padStart(2, "0")
    records.push({
      id: `c-${i}`,
      callerName: people[(i * 7) % people.length],
      phone: `+1 (512) 555-${String(100 + ((i * 37) % 900)).padStart(4, "0")}`,
      startedAt: at(0, minutes > 0 ? `${hh}:${mm}` : "00:10"),
      durationSeconds: 60 + ((i * 53) % 220),
      handledBy: i === 23 ? "owner" : "ai",
      source: sources[i % sources.length],
      outcome: i === 23 ? "Callback needed" : outcomes[i % outcomes.length],
      recording: i % 9 === 0 ? "none" : "available",
    })
  }
  for (let i = 48; i < 78; i++) {
    const day = i < 62 ? 1 : 2 + ((i - 62) % 5)
    records.push({
      id: `c-${i}`,
      callerName: people[(i * 5) % people.length],
      phone: `+1 (512) 555-${String(100 + ((i * 41) % 900)).padStart(4, "0")}`,
      startedAt: at(day, `${String(8 + (i % 9)).padStart(2, "0")}:${String((i * 13) % 60).padStart(2, "0")}`),
      durationSeconds: 70 + ((i * 47) % 200),
      handledBy: i % 11 === 0 ? "missed" : i % 7 === 0 ? "owner" : "ai",
      source: sources[(i + 2) % sources.length],
      outcome: i % 11 === 0 ? "Callback needed" : outcomes[(i + 1) % outcomes.length],
      recording: i % 11 === 0 ? "none" : "available",
    })
  }
  return records.sort((a, b) => b.startedAt.localeCompare(a.startedAt))
}

const all = build()

const startOfDay = (offset: number) => {
  const d = new Date()
  d.setDate(d.getDate() - offset)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

function inRange(iso: string, range: CallsQuery["date"]) {
  const t = new Date(iso).getTime()
  if (range === "today") return t >= startOfDay(0)
  if (range === "yesterday") return t >= startOfDay(1) && t < startOfDay(0)
  return t >= startOfDay(6)
}

function summarize(rows: CallRecord[]): CallsSummary {
  const answered = rows.filter((r) => r.handledBy !== "missed")
  return {
    total: rows.length,
    aiAnswered: rows.filter((r) => r.handledBy === "ai").length,
    escalated: rows.filter((r) => r.handledBy === "owner").length,
    missed: rows.filter((r) => r.handledBy === "missed").length,
    averageDurationSeconds: answered.length ? Math.round(answered.reduce((s, r) => s + r.durationSeconds, 0) / answered.length) : 0,
    leadsQualified: rows.filter((r) => r.outcome === "Qualified lead" || r.outcome === "Visit booked").length,
  }
}

export function queryDemoCalls(q: CallsQuery): CallsPage {
  const inDate = all.filter((r) => inRange(r.startedAt, q.date))
  const needle = q.search.trim().toLowerCase()
  const digits = needle.replace(/\D/g, "")
  const filtered = inDate.filter(
    (r) =>
      (q.status === "all" || r.handledBy === q.status) &&
      (q.source === "all" || r.source === q.source) &&
      (q.outcome === "all" || r.outcome === q.outcome) &&
      (!needle || r.callerName.toLowerCase().includes(needle) || (digits.length > 1 && r.phone.replace(/\D/g, "").includes(digits))),
  )
  const start = (q.page - 1) * q.pageSize
  return { data: filtered.slice(start, start + q.pageSize), total: filtered.length, summary: summarize(inDate) }
}

const sarahTranscript: TranscriptLine[] = [
  { at: "00:00", speaker: "ai", text: "Thank you for calling Evergreen Home Services. I’m Avery, your AI assistant. How can I help today?" },
  { at: "00:12", speaker: "caller", text: "Hail hit my roof last night. Can someone come take a look?" },
  { at: "00:24", speaker: "ai", text: "Of course. Are you planning to file an insurance claim?" },
  { at: "00:38", speaker: "caller", text: "Yes. We have asphalt shingles and there’s a leak upstairs. The address is 418 Oakridge Drive, Austin." },
  { at: "01:25", speaker: "ai", text: "I can arrange a property inspection for 10:00 AM. Alex will assess the damage and discuss next steps." },
  { at: "02:10", speaker: "caller", text: "That works. Please send the confirmation to this number." },
]

function genericTranscript(r: CallRecord): TranscriptLine[] {
  const first = r.callerName.split(" ")[0]
  return [
    { at: "00:00", speaker: "ai", text: "Thank you for calling Evergreen Home Services. I’m Avery, your AI assistant. How can I help today?" },
    { at: "00:11", speaker: "caller", text: `Hi, this is ${first}. I’d like some help with a repair at my home.` },
    { at: "00:26", speaker: "ai", text: "Happy to help. Could you tell me the address and what’s happening?" },
    { at: "00:48", speaker: "caller", text: "It’s on the east side of Austin. I saw your business online." },
    { at: "01:20", speaker: "ai", text: r.outcome === "Visit booked" ? "I can book a visit for you. Which day works best?" : "I’ve noted the details and the team will follow up shortly." },
  ]
}

export function getDemoCall(id: string): CallDetail | null {
  const r = all.find((c) => c.id === id)
  if (!r) return null
  const isSarah = r.id === "c-0"
  return {
    ...r,
    agentName: "Avery",
    transcript: isSarah ? sarahTranscript : genericTranscript(r),
    summary: isSarah
      ? {
          headline: "A storm-damage inspection, ready for your team.",
          body: "Sarah reported hail damage and an upstairs leak at a two-story property. She intends to file an insurance claim and requested an inspection as soon as possible.",
          service: "Roof inspection",
          urgency: "High · Active leak",
          property: "418 Oakridge Dr, Austin",
          nextAction: "Property visit · Today, 10 AM",
        }
      : {
          headline: `${r.outcome}, ready for your team.`,
          body: `${r.callerName} called about a repair and was handled ${r.handledBy === "ai" ? "by the AI receptionist" : "with an owner escalation"}. Outcome: ${r.outcome.toLowerCase()}.`,
          service: "General repair",
          urgency: "Normal",
          property: "Austin, TX",
          nextAction: r.outcome === "Callback needed" ? "Call back today" : "Review and follow up",
        },
  }
}
