import type { Lead, LeadsResponse, LeadStage, NewLeadInput } from "../types"

/**
 * Sample CRM for the development demo session only (see get-leads.ts). It lives in memory so moving a
 * card or adding a lead sticks while the app is open. Loaded with a dynamic import behind `import.meta.env.DEV`.
 */

function lead(id: string, name: string, stage: LeadStage, value: number, service: string, statusLabel: string, priority: boolean, meta: string, extra: Partial<Lead> = {}): Lead {
  const slug = name.toLowerCase().replace(/[^a-z]+/g, ".")
  return {
    id,
    name,
    email: `${slug}@example.com`,
    phone: `+1 (512) 555-${String(100 + (id.charCodeAt(id.length - 1) * 7) % 900)}`,
    stage,
    estimatedValue: value,
    service,
    statusLabel,
    priority,
    meta,
    owner: "Alex Morgan",
    address: "Austin, TX",
    requirements: service,
    customerNotes: "No notes yet.",
    timeline: [{ at: "Today", title: "Lead created" }],
    nextVisit: null,
    draftQuoteId: null,
    internalTask: null,
    ...extra,
  }
}

const sarah = lead("l-sarah", "Sarah Miller", "new", 12800, "Roof inspection", "New", true, "AI call · 9:42 AM", {
  email: "sarah.miller@example.com",
  phone: "+1 (512) 555-0183",
  address: "418 Oakridge Dr, Austin, TX 78745",
  requirements: "Hail damage · Asphalt shingles · Two-story property",
  customerNotes: "Upstairs leak · Insurance claim planned",
  timeline: [
    { at: "09:42 AM", title: "Incoming call answered by Avery", href: "/call-history/c-0" },
    { at: "09:45 AM", title: "Lead qualified and owner notified", href: "/call-history/c-0" },
    { at: "09:46 AM", title: "Property visit requested for 10:00 AM", href: "/calendar" },
    { at: "Next step", title: "Review scope and prepare a quotation", href: "/quotations" },
  ],
  nextVisit: { when: "Today, 10:00 – 11:30 AM", detail: "Sarah Miller · Roof inspection\n418 Oakridge Dr, Austin, TX 78745\nAssigned to Alex Morgan" },
  draftQuoteId: "Q-1042",
  internalTask: "Bring moisture meter to inspection.",
})

const leadsDb: Lead[] = [
  sarah,
  lead("l-noah", "Noah Williams", "new", 4600, "Gutter repair", "New", false, "Website · 8:32 AM"),
  lead("l-sofia", "Sofia Garcia", "new", 5000, "Roof repair", "New", false, "Referral · Yesterday"),
  lead("l-ethan", "Ethan Clark", "new", 0, "Roof inspection", "New", false, "Google Ads · Yesterday"),

  lead("l-james", "James Wilson", "contacted", 6200, "HVAC upgrade", "Follow up today", false, "Call · 1 hour ago"),
  lead("l-lucas", "Lucas Martin", "contacted", 8500, "Roof repair", "Contacted", false, "Email · Yesterday"),
  lead("l-mia2", "Mia Robinson", "contacted", 4200, "Gutter cleaning", "Contacted", false, "Website · 2 days ago"),
  lead("l-liam", "Liam Anderson", "contacted", 5400, "Leak repair", "Contacted", false, "Google Ads · 2 days ago"),
  lead("l-harper", "Harper Wright", "contacted", 2500, "Roof inspection", "Contacted", false, "Referral · 3 days ago"),

  lead("l-emma", "Emma Thompson", "qualified", 8400, "Gutter replacement", "High priority", true, "Property visit · Today"),
  lead("l-ava", "Ava Robinson", "qualified", 14000, "Roof replacement", "Qualified", false, "AI call · Yesterday"),
  lead("l-evelyn", "Evelyn Green", "qualified", 5200, "Flashing repair", "Qualified", false, "Website · Yesterday"),
  lead("l-oliver2", "Oliver Baker", "qualified", 3600, "Skylight seal", "Qualified", false, "AI call · 2 days ago"),
  lead("l-abigail", "Abigail Adams", "qualified", 4000, "Roof repair", "Qualified", false, "Referral · 2 days ago"),
  lead("l-henry2", "Henry Nelson", "qualified", 3000, "Gutter repair", "Qualified", false, "Website · 3 days ago"),

  lead("l-oliver", "Oliver Brown", "appointment", 9800, "Roof inspection", "Confirmed", false, "Visit · Mon, Nov 23"),
  lead("l-mia", "Mia Davis", "appointment", 7200, "Leak repair", "Confirmed", false, "Phone · Tomorrow"),
  lead("l-emily", "Emily Hill", "appointment", 8200, "Roof repair", "Confirmed", false, "Visit · Tue, Nov 24"),
  lead("l-jack", "Jack Rivera", "appointment", 6000, "Gutter system", "Confirmed", false, "Virtual · Wed, Nov 25"),

  lead("l-olivia", "Olivia Chen", "quotation", 12800, "Roof replacement", "Viewed", false, "Q-1041 · Yesterday"),
  lead("l-ethan2", "Ethan Scott", "quotation", 7800, "Roof repair", "Sent", false, "Q-1039 · 2 days ago"),
  lead("l-logan", "Logan King", "quotation", 5600, "Gutter replacement", "Viewed", false, "Q-1038 · 3 days ago"),
  lead("l-amelia", "Amelia Young", "quotation", 4400, "Leak repair", "Sent", false, "Q-1036 · 4 days ago"),
  lead("l-mason", "Mason Hall", "quotation", 4000, "Roof inspection", "Sent", false, "Q-1035 · 5 days ago"),

  lead("l-william", "William Taylor", "negotiation", 18000, "Full roof", "Negotiating", false, "Updated · Today"),
  lead("l-isabella2", "Isabella Walker", "negotiation", 9200, "Roof replacement", "Negotiating", false, "Updated · Yesterday"),
  lead("l-lucas2", "Lucas Lewis", "negotiation", 6000, "Gutter system", "Negotiating", false, "Updated · 2 days ago"),

  lead("l-isabella", "Isabella Moore", "won", 8900, "Gutter system", "Won", false, "Accepted · Today"),
  ...Array.from({ length: 11 }, (_, i) => lead(`l-won-${i}`, ["Chloe Hughes", "Wyatt Price", "Grace Bell", "Carter Ward", "Zoe Cooper", "Dylan Reed", "Lily Foster", "Owen Brooks", "Nora Ross", "Caleb Long", "Ruby Hayes"][i], "won", 6000 + ((i * 1370) % 6000), ["Roof replacement", "Gutter system", "Roof repair"][i % 3], "Won", false, `Accepted · ${i + 1} day${i ? "s" : ""} ago`)),

  lead("l-henry", "Henry Thomas", "lost", 4200, "Roof repair", "Lost", false, "Budget · Nov 18"),
  lead("l-sam", "Sam Peters", "lost", 5200, "Gutter repair", "Lost", false, "No response · Nov 16"),
]

const OPEN: LeadStage[] = ["new", "contacted", "qualified", "appointment", "quotation", "negotiation"]

export function listDemoLeads(): LeadsResponse {
  const open = leadsDb.filter((l) => OPEN.includes(l.stage))
  const won = leadsDb.filter((l) => l.stage === "won").length
  const lost = leadsDb.filter((l) => l.stage === "lost").length
  return {
    data: structuredClone(leadsDb),
    summary: {
      openPipelineValue: open.reduce((s, l) => s + l.estimatedValue, 0),
      activeLeads: open.length,
      winRatePercent: won + lost ? Math.round((won / (won + lost)) * 100) : 0,
      newThisWeek: leadsDb.filter((l) => l.stage === "new").length * 3,
    },
  }
}

export function getDemoLead(id: string): Lead | null {
  const found = leadsDb.find((l) => l.id === id)
  return found ? structuredClone(found) : null
}

export function moveDemoLead(id: string, stage: LeadStage): Lead {
  const l = leadsDb.find((x) => x.id === id)
  if (!l) throw new Error("Lead not found")
  l.stage = stage
  return structuredClone(l)
}

export function addDemoLead(input: NewLeadInput): Lead {
  const l = lead(`l-new-${leadsDb.length}`, input.name, "new", input.estimatedValue, input.service, "New", false, `${input.source} · Just now`, { email: input.email, phone: input.phone })
  leadsDb.unshift(l)
  return structuredClone(l)
}
