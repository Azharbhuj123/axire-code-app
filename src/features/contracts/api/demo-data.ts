import { ApiError } from "@/services/api/client"
import type { Contract, ContractAction, ContractEvent, NewContractInput } from "../types"

/** Sample contracts for the development demo session only (see get-contracts.ts). Saved in localStorage so the demo survives reloads. */
const STORE = "axire.demo.contracts"
const at = (daysAgo: number, h: number, m = 0) => {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  d.setHours(h, m, 0, 0)
  return d.toISOString()
}
const ev = (id: string, title: string, detail: string, when: string, done = true): ContractEvent => ({ id, title, detail, at: when, done })

const seed: Contract[] = [
  {
    id: "c-2042",
    number: "C-2042",
    quoteNumber: "Q-1042",
    title: "Roof replacement",
    customerName: "Sarah Miller",
    customerEmail: "sarah.miller@example.com",
    address: "418 Oakridge Dr, Austin, TX 78745",
    total: 12800,
    depositPercent: 40,
    scope: "Remove existing shingles, inspect decking, install underlayment and architectural shingles, replace flashing, and clean up the site.",
    start: "Nov 24, 2026",
    completion: "Nov 27, 2026",
    status: "sent",
    signedName: null,
    events: [
      ev("e1", "Created", "Alex Morgan", at(1, 9, 10)),
      ev("e2", "Sent for signature", "Demo email", at(1, 9, 14)),
      ev("e3", "Viewed by customer", "Sarah Miller", at(1, 9, 23)),
      ev("e4", "Awaiting customer signature", "No signature recorded yet", at(0, 0), false),
    ],
  },
  {
    id: "c-2041",
    number: "C-2041",
    quoteNumber: "Q-1041",
    title: "Roof replacement",
    customerName: "Olivia Chen",
    customerEmail: "olivia.chen@example.com",
    address: "74 Meadow Ridge Rd, Austin, TX 78748",
    total: 12800,
    depositPercent: 40,
    scope: "Tear-off and replacement of the main roof, new underlayment and flashing, ridge vent installation.",
    start: "Nov 30, 2026",
    completion: "Dec 3, 2026",
    status: "signed",
    signedName: "Olivia Chen",
    events: [
      ev("e1", "Created", "Alex Morgan", at(4, 11, 0)),
      ev("e2", "Sent for signature", "Demo email", at(4, 11, 5)),
      ev("e3", "Viewed by customer", "Olivia Chen", at(3, 8, 40)),
      ev("e4", "Signed", "Olivia Chen", at(3, 8, 52)),
    ],
  },
]

function load(): Contract[] {
  try {
    const raw = localStorage.getItem(STORE)
    if (raw) return JSON.parse(raw) as Contract[]
  } catch {
    /* fall back to the sample data */
  }
  return seed.map((c) => ({ ...c, events: [...c.events] }))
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
const clone = (c: Contract): Contract => ({ ...c, events: c.events.map((e) => ({ ...e })) })

export async function listDemoContracts() {
  await delay()
  return db.map(clone)
}
export async function getDemoContract(id: string) {
  await delay()
  const c = db.find((x) => x.id === id || x.number === id)
  return c ? clone(c) : undefined
}
export async function createDemoContract(input: NewContractInput): Promise<Contract> {
  await delay()
  const n = Math.max(2042, ...db.map((c) => Number(c.number.slice(2)))) + 1
  const c: Contract = {
    ...input,
    id: `c-${n}`,
    number: `C-${n}`,
    start: "To be scheduled",
    completion: "To be scheduled",
    status: "draft",
    signedName: null,
    events: [ev("e1", "Created", "Alex Morgan", new Date().toISOString())],
  }
  db = [c, ...db]
  save()
  return clone(c)
}
export async function actDemoContract(id: string, action: ContractAction, payload?: { name?: string }): Promise<Contract> {
  await delay()
  const c = db.find((x) => x.id === id)
  if (!c) throw new ApiError(404, "Contract not found")
  const now = new Date().toISOString()
  const pending = c.events.filter((e) => e.done)
  if (action === "send") {
    if (c.status !== "draft") throw new ApiError(409, "This contract has already been sent.")
    c.status = "sent"
    c.events = [...pending, ev(`e${pending.length + 1}`, "Sent for signature", "Demo email", now), ev("pending", "Awaiting customer signature", "No signature recorded yet", now, false)]
  } else if (action === "remind") {
    if (c.status === "signed" || c.status === "draft") throw new ApiError(409, "A reminder can only be sent while the contract awaits signature.")
    c.events = [...pending, ev(`e${pending.length + 1}`, "Reminder sent", "Demo email", now), ev("pending", "Awaiting customer signature", "No signature recorded yet", now, false)]
  } else {
    if (c.status === "signed") throw new ApiError(409, "This contract is already signed.")
    if (!payload?.name?.trim()) throw new ApiError(422, "Type your name to sign.")
    c.status = "signed"
    c.signedName = payload.name.trim()
    c.events = [...pending, ev(`e${pending.length + 1}`, "Signed", payload.name.trim(), now)]
  }
  save()
  return clone(c)
}
