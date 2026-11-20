import { ApiError } from "@/services/api/client"
import type { NewQuoteInput, Quote, QuoteLine, QuoteStatus, QuotesResponse } from "../types"
import { quoteTotals } from "../types"

/** Sample quotations for the development demo session only (see get-quotes.ts). Saved in localStorage so the demo survives reloads. */
const STORE = "axire.demo.quotes"
const iso = (daysAgo: number, hour = 9) => {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  d.setHours(hour, 0, 0, 0)
  return d.toISOString()
}
const lines = (...a: [string, number][]): QuoteLine[] => a.map(([description, amount], i) => ({ id: `l${i}`, description, amount }))

function q(n: number, name: string, project: string, status: QuoteStatus, daysAgo: number, ls: QuoteLine[], extra: Partial<Quote> = {}): Quote {
  const slug = name.toLowerCase().replace(/[^a-z]+/g, ".")
  return {
    id: `q-${n}`,
    number: `Q-${n}`,
    customerId: null,
    customerName: name,
    customerEmail: `${slug}@example.com`,
    address: "Austin, TX",
    project,
    description: project,
    lines: ls,
    discountPercent: 0,
    taxPercent: 0,
    taxNote: "Demo tax-exempt project",
    depositPercent: 40,
    status,
    issuedAt: iso(daysAgo),
    updatedAt: iso(daysAgo, 10),
    ...extra,
  }
}

const seed: Quote[] = [
  q(1042, "Sarah Miller", "Roof replacement", "draft", 0, lines(["Architectural shingles", 7200], ["Materials & underlayment", 2400], ["Installation labor", 3200]), { customerId: "c-sarah", address: "418 Oakridge Dr, Austin, TX 78745" }),
  q(1041, "Olivia Chen", "Roof replacement", "accepted", 0, lines(["Architectural shingles", 7200], ["Materials & underlayment", 2400], ["Installation labor", 3200]), { customerId: "c-olivia", address: "74 Meadow Ridge Rd, Austin, TX 78748" }),
  q(1040, "Emma Thompson", "Gutter replacement", "viewed", 0, lines(["Seamless gutters", 5200], ["Downspouts & fittings", 1200], ["Installation labor", 2000]), { customerId: "c-emma" }),
  q(1039, "Oliver Brown", "Roof inspection", "sent", 1, lines(["Inspection & report", 1800], ["Minor repairs", 8000]), { customerId: "c-oliver" }),
  q(1038, "William Taylor", "Full roof", "negotiation", 3, lines(["Full tear-off", 6000], ["Metal roofing system", 9000], ["Labor", 3000])),
  q(1037, "Ava Robinson", "Roof repair", "expired", 4, lines(["Flashing & repair", 9000], ["Labor", 5000])),
  q(1036, "Henry Thomas", "Repair assessment", "rejected", 5, lines(["Assessment", 1200], ["Repairs", 3000])),
  q(1035, "Mia Davis", "Window install", "accepted", 6, lines(["Windows (x6)", 8400], ["Labor", 3600]), { customerId: "c-mia" }),
  q(1034, "Daniel Brooks", "Leak repair", "draft", 7, lines(["Leak repair", 2400])),
  q(1033, "James Wilson", "HVAC upgrade", "accepted", 9, lines(["HVAC unit", 9800], ["Installation", 4200]), { customerId: "c-james" }),
]

function load(): Quote[] {
  try {
    const raw = localStorage.getItem(STORE)
    if (raw) return JSON.parse(raw) as Quote[]
  } catch {
    /* fall back to the sample data */
  }
  return seed.map((x) => ({ ...x }))
}
let db = load()
const save = () => {
  try {
    localStorage.setItem(STORE, JSON.stringify(db))
  } catch {
    /* storage unavailable: changes last for this session only */
  }
}
const delay = () => new Promise((r) => setTimeout(r, 180))
const sorted = () => [...db].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

export async function listDemoQuotes(): Promise<QuotesResponse> {
  await delay()
  const open = db.filter((x) => ["sent", "viewed", "negotiation"].includes(x.status))
  const accepted = db.filter((x) => x.status === "accepted")
  const decided = db.filter((x) => ["accepted", "rejected", "expired"].includes(x.status))
  return {
    data: sorted(),
    summary: {
      total: db.length,
      pending: open.length,
      pendingValue: open.reduce((n, x) => n + quoteTotals(x).total, 0),
      acceptedValue: accepted.reduce((n, x) => n + quoteTotals(x).total, 0),
      acceptanceRate: decided.length ? Math.round((accepted.length / decided.length) * 100) : 0,
      awaiting: open.length,
      viewedRecently: db.filter((x) => x.status === "viewed").length,
      drafts: db.filter((x) => x.status === "draft").length,
    },
  }
}
export async function getDemoQuote(id: string) {
  await delay()
  return db.find((x) => x.id === id || x.number === id)
}
export async function createDemoQuote(input: NewQuoteInput): Promise<Quote> {
  await delay()
  const n = Math.max(1042, ...db.map((x) => Number(x.number.slice(2)))) + 1
  const now = new Date().toISOString()
  const quote: Quote = { ...input, id: `q-${n}`, number: `Q-${n}`, issuedAt: now, updatedAt: now }
  db = [quote, ...db]
  save()
  return { ...quote }
}
export async function updateDemoQuote(id: string, patch: Partial<NewQuoteInput>): Promise<Quote> {
  await delay()
  const found = db.find((x) => x.id === id)
  if (!found) throw new ApiError(404, "Quotation not found")
  Object.assign(found, patch, { updatedAt: new Date().toISOString() })
  save()
  return { ...found }
}
