import type { IconName } from "@/components/shared/icon"

export type SearchGroup = "Leads" | "Customers" | "Calls" | "Appointments" | "Quotations" | "Contracts" | "Invoices" | "Jobs" | "Reviews" | "Automations" | "Integrations" | "Team" | "Support" | "Help articles"

export interface SearchEntry {
  id: string
  group: SearchGroup
  label: string
  /** Secondary line, e.g. “Q-1042 · Roof replacement”. */
  hint: string
  icon: IconName
  /** Extra text that should match but isn’t shown. */
  keywords: string[]
  to: string
}

export const groupOrder: SearchGroup[] = ["Leads", "Customers", "Calls", "Appointments", "Quotations", "Contracts", "Invoices", "Jobs", "Reviews", "Automations", "Integrations", "Team", "Help articles", "Support"]

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
const digits = (s: string) => s.replace(/\D/g, "")

/** Every word typed must appear somewhere in the entry; matches in the label count most. 0 means no match. */
export function scoreEntry(e: SearchEntry, query: string): number {
  const terms = norm(query).split(/\s+/).filter(Boolean)
  if (terms.length === 0) return 0
  const label = norm(e.label)
  const hint = norm(e.hint)
  const extra = norm(e.keywords.join(" "))
  const phone = digits(`${e.label} ${e.hint} ${e.keywords.join(" ")}`)
  let total = 0
  for (const t of terms) {
    let s = 0
    if (label.startsWith(t)) s = 10
    else if (label.split(/[\s·,.-]+/).some((w) => w.startsWith(t))) s = 8
    else if (label.includes(t)) s = 6
    else if (hint.includes(t)) s = 4
    else if (extra.includes(t)) s = 3
    else if (digits(t).length >= 3 && phone.includes(digits(t))) s = 3
    if (s === 0) return 0
    total += s
  }
  return total
}

export function searchEntries(entries: SearchEntry[], query: string, perGroup = 5) {
  const scored = entries.map((e) => ({ e, s: scoreEntry(e, query) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s)
  const byGroup = new Map<SearchGroup, SearchEntry[]>()
  for (const { e } of scored) {
    const list = byGroup.get(e.group) ?? []
    if (list.length < perGroup) byGroup.set(e.group, [...list, e])
  }
  return groupOrder.filter((g) => byGroup.has(g)).map((g) => ({ group: g, entries: byGroup.get(g)! }))
}
