import type { Customer, CustomersPage, CustomersQuery, NewCustomerInput, Relationship } from "../types"

/** Sample customers for the development demo session only (see get-customers.ts). Held in memory; loaded via dynamic import behind `import.meta.env.DEV`. */

const slug = (n: string) => n.toLowerCase().replace(/[^a-z]+/g, ".")

function generatedJobs(ltv: number, service: string, relationship: Relationship) {
  if (relationship === "new" || ltv <= 0) return []
  const parts = relationship === "repeat" ? 2 : 1
  return Array.from({ length: parts }, (_, i) => {
    const amount = Math.round(ltv / parts)
    return { id: `gj${i}`, title: i === 0 ? service : "Follow-up repair", amount, detail: `Q-${1000 + i * 7} accepted · INV-${3000 + i * 11} ${relationship === "payment_due" ? "overdue" : "paid"}` }
  })
}

function make(id: string, name: string, since: string, relationship: Relationship, ltv: number, last: string, service: string, address: string, city: string, extra: Partial<Customer> = {}): Customer {
  return {
    id,
    name,
    email: `${slug(name)}@example.com`,
    phone: `+1 (512) 555-${String(100 + ((id.length * 37 + name.length * 91) % 900)).padStart(4, "0")}`,
    customerSince: since,
    relationship,
    lifetimeValue: ltv,
    lastActivity: last,
    service,
    properties: [{ id: `${id}-p1`, address, city, primary: true }],
    completedJobs: relationship === "repeat" ? 3 : relationship === "new" ? 0 : 1,
    jobs: generatedJobs(ltv, service, relationship),
    timeline: [
      { at: "Recently", title: last },
      { at: "Last week", title: relationship === "new" ? "First call answered by the AI receptionist" : "Quotation viewed" },
      { at: "Earlier", title: relationship === "new" ? "Added to the directory" : "Invoice paid in full" },
    ],
    notes: relationship === "payment_due" ? "Invoice is overdue — a friendly reminder goes out automatically. Prefers email over calls." : relationship === "new" ? "New enquiry. Follow up within a day to book a property visit." : "Prefers morning appointments. Happy to be contacted by text.",
    review: relationship === "repeat" ? { label: "5-star review", quote: "Professional from start to finish." } : null,
    ...extra,
  }
}

const olivia = make("c-olivia", "Olivia Chen", "2024-03-12", "repeat", 24600, "Accepted Q-1041", "Roof replacement", "74 Meadow Ridge Rd", "Austin, TX 78748", {
  email: "olivia.chen@example.com",
  phone: "+1 (512) 555-0147",
  properties: [
    { id: "c-olivia-p1", address: "74 Meadow Ridge Rd", city: "Austin, TX 78748", primary: true },
    { id: "c-olivia-p2", address: "11 Lakewood Court", city: "Austin, TX", primary: false },
  ],
  completedJobs: 3,
  jobs: [
    { id: "j1", title: "Roof replacement", amount: 12800, detail: "Q-1041 accepted · C-2041 signed · INV-3041 paid" },
    { id: "j2", title: "Flashing repair", amount: 4600, detail: "Q-0988 accepted · INV-2977 paid" },
    { id: "j3", title: "Gutter replacement", amount: 7200, detail: "Q-0912 accepted · INV-2840 paid" },
  ],
  timeline: [
    { at: "Today · 9:03 AM", title: "Called about the roof inspection follow-up" },
    { at: "Today · 9:34 AM", title: "Accepted quotation Q-1041 · $12,800" },
    { at: "Yesterday · 4:20 PM", title: "Viewed quotation Q-1041" },
    { at: "Nov 17", title: "Inspection completed at 74 Meadow Ridge Rd" },
  ],
  notes: "Prefers morning visits. Dog on site — call before arriving. Happy to be contacted by text.",
  review: { label: "5-star review · Mar 2024", quote: "Professional from start to finish." },
})

const named: Customer[] = [
  make("c-sarah", "Sarah Miller", "2026-11-21", "new", 0, "AI call · 9:42 AM", "Roof inspection", "418 Oakridge Dr", "Austin, TX 78745"),
  olivia,
  make("c-emma", "Emma Thompson", "2025-06-02", "active", 8400, "Site visit booked", "Gutter replacement", "9 Willow Creek Ln", "Round Rock, TX 78664"),
  make("c-daniel", "Daniel Brooks", "2025-01-18", "payment_due", 2400, "Invoice overdue", "Leak repair", "220 Cedar Hollow", "Cedar Park, TX 78613"),
  make("c-james", "James Wilson", "2023-09-30", "repeat", 15900, "HVAC consultation", "HVAC", "35 Bluebonnet Trl", "Pflugerville, TX 78660"),
  make("c-isabella", "Isabella Moore", "2025-10-05", "active", 5200, "Quotation viewed", "Siding", "812 Barton Springs Rd", "Austin, TX 78704"),
  make("c-oliver", "Oliver Brown", "2024-07-14", "repeat", 11300, "Invoice paid", "Roof repair", "6 Pecan Grove", "Georgetown, TX 78626"),
  make("c-mia", "Mia Davis", "2026-02-21", "active", 3100, "Appointment completed", "Window install", "58 Sunset Ridge", "Leander, TX 78641"),
]

const firsts = ["Liam", "Noah", "Ava", "Sophia", "Lucas", "Amelia", "Ethan", "Harper", "Mason", "Evelyn", "Logan", "Abigail", "Henry", "Ella", "Jack", "Grace", "Leo", "Chloe", "Owen", "Zoe"]
const lasts = ["Patel", "Garcia", "Nguyen", "Kim", "Lopez", "Clark", "Reed", "Young", "Hall", "Allen", "Scott", "Adams"]
const services = ["Roof replacement", "Gutter replacement", "HVAC", "Siding", "Window install", "Leak repair", "Roof inspection"]
const rels: Relationship[] = ["active", "repeat", "active", "new", "repeat", "payment_due"]
const cities = ["Austin, TX 78701", "Round Rock, TX 78664", "Cedar Park, TX 78613", "Pflugerville, TX 78660", "Leander, TX 78641"]

const generated = Array.from({ length: 40 }, (_, i) => {
  const rel = rels[i % rels.length]
  return make(
    `c-gen-${i}`,
    `${firsts[i % firsts.length]} ${lasts[(i * 5) % lasts.length]}`,
    `202${3 + (i % 3)}-0${1 + (i % 9)}-1${i % 9}`,
    rel,
    rel === "new" ? 0 : 1200 + ((i * 937) % 18000),
    ["Quotation viewed", "Invoice paid", "Call answered", "Appointment booked"][i % 4],
    services[i % services.length],
    `${100 + i * 13} Oak Meadow Dr`,
    cities[i % cities.length],
  )
})

const db: Customer[] = [...named, ...generated]
let seq = 0

const delay = () => new Promise((r) => setTimeout(r, 200))

export async function queryDemoCustomers(q: CustomersQuery): Promise<CustomersPage> {
  await delay()
  const needle = q.search?.trim().toLowerCase()
  const filtered = db.filter(
    (c) =>
      (!q.service || q.service === "all" || c.service === q.service) &&
      (!needle || c.name.toLowerCase().includes(needle) || c.email.toLowerCase().includes(needle) || c.properties.some((p) => `${p.address} ${p.city}`.toLowerCase().includes(needle))),
  )
  const paying = db.filter((c) => c.lifetimeValue > 0)
  return {
    data: filtered.slice((q.page - 1) * q.pageSize, q.page * q.pageSize),
    total: filtered.length,
    services: [...new Set(db.map((c) => c.service))].sort(),
    summary: {
      totalCustomers: db.length,
      repeatCustomers: db.filter((c) => c.relationship === "repeat").length,
      averageLifetimeValue: Math.round(paying.reduce((n, c) => n + c.lifetimeValue, 0) / Math.max(1, paying.length)),
      satisfaction: 4.9,
    },
  }
}

export async function getDemoCustomer(id: string): Promise<Customer | undefined> {
  await delay()
  return db.find((c) => c.id === id)
}

export async function addDemoCustomer(input: NewCustomerInput): Promise<Customer> {
  await delay()
  const c = make(`c-new-${++seq}`, input.name, new Date().toISOString().slice(0, 10), "new", 0, "Customer added", input.service, input.address, input.city, { email: input.email, phone: input.phone })
  db.unshift(c)
  return c
}
