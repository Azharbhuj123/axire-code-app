import { ApiError } from "@/services/api/client"
import { addDays, toDate, todayIn } from "../dates"
import type { Appointment, AppointmentInput, AppointmentKind, TeamMember } from "../types"

/** Sample schedule for the development demo session only (see get-calendar.ts). Lives in memory; loaded via dynamic import behind `import.meta.env.DEV`. */

export const demoTeam: TeamMember[] = [
  { id: "t-alex", name: "Alex Morgan", weekdayHours: "8:00 AM–5:00 PM", saturdayHours: "9:00 AM–1:00 PM", capacity: "6 of 8 visits booked", status: "Available" },
  { id: "t-jamie", name: "Jamie Lee", weekdayHours: "8:00 AM–5:00 PM", saturdayHours: "Off", capacity: "4 of 8 visits booked", status: "Available" },
  { id: "t-sam", name: "Sam Rivera", weekdayHours: "7:00 AM–4:00 PM", saturdayHours: "9:00 AM–1:00 PM", capacity: "5 of 6 jobs booked", status: "Limited" },
  { id: "t-crew-a", name: "Crew A", weekdayHours: "7:00 AM–4:00 PM", saturdayHours: "Off", capacity: "Roof replacement", status: "On site" },
  { id: "t-crew-b", name: "Crew B", weekdayHours: "7:00 AM–4:00 PM", saturdayHours: "Off", capacity: "Roof repairs", status: "Available" },
]
const owner = (id: string) => demoTeam.find((t) => t.id === id)!

const customers: Record<string, { id: string | null; phone: string; address: string }> = {
  "Sarah Miller": { id: "c-sarah", phone: "+1 (512) 555-0183", address: "418 Oakridge Dr, Austin, TX 78745" },
  "James Wilson": { id: "c-james", phone: "+1 (512) 555-0127", address: "35 Bluebonnet Trl, Pflugerville, TX" },
  "Emma Thompson": { id: "c-emma", phone: "+1 (512) 555-0115", address: "9 Willow Creek Ln, Round Rock, TX" },
  "Daniel Brooks": { id: "c-daniel", phone: "+1 (512) 555-0172", address: "220 Cedar Hollow, Cedar Park, TX" },
  "Olivia Chen": { id: "c-olivia", phone: "+1 (512) 555-0147", address: "74 Meadow Ridge Rd, Austin, TX 78748" },
  "Noah Williams": { id: null, phone: "+1 (512) 555-0164", address: "" },
  "Mia Davis": { id: "c-mia", phone: "+1 (512) 555-0204", address: "58 Sunset Ridge, Leander, TX" },
  "Oliver Brown": { id: "c-oliver", phone: "+1 (512) 555-0188", address: "6 Pecan Grove, Georgetown, TX" },
}
const slug = (n: string) => n.toLowerCase().replace(/[^a-z]+/g, ".")

function make(date: string, s: number, e: number, name: string, title: string, kind: AppointmentKind, ownerId: string, extra: Partial<Appointment> = {}): Appointment {
  const c = customers[name]
  const internal = kind === "internal"
  return {
    // Stable across reloads and days, so a link to an appointment keeps working.
    id: `a-${date.replace(/-/g, "")}-${s}-${ownerId.replace("t-", "")}`,
    customerName: name,
    customerId: c?.id ?? null,
    title,
    kind,
    date,
    startMinutes: s,
    endMinutes: e,
    address: kind === "visit" ? (c?.address ?? "") : "",
    ownerId,
    ownerName: owner(ownerId).name,
    status: "confirmed",
    phone: c?.phone ?? "",
    email: internal ? "" : `${slug(name)}@example.com`,
    notes: internal ? "" : "No notes yet.",
    meetingLink: null,
    ...extra,
  }
}

const today = todayIn(Intl.DateTimeFormat().resolvedOptions().timeZone)

const db: Appointment[] = [
  make(today, 600, 690, "Sarah Miller", "Roof inspection", "visit", "t-alex", { notes: "Hail damage and upstairs leak. Bring moisture meter.", id: "a-sarah" }),
  make(today, 690, 750, "James Wilson", "HVAC consultation", "virtual", "t-jamie"),
  make(today, 780, 870, "Daniel Brooks", "Leak assessment", "visit", "t-sam"),
  make(today, 840, 870, "Emma Thompson", "Phone consultation", "phone", "t-alex"),
  make(today, 930, 990, "Team planning", "Weekly planning", "internal", "t-alex"),
]

const pool: [string, string, AppointmentKind, string, number, number][] = [
  ["Emma Thompson", "Gutter assessment", "visit", "t-alex", 540, 630],
  ["Olivia Chen", "Roof replacement", "visit", "t-sam", 660, 780],
  ["Noah Williams", "Phone consultation", "phone", "t-jamie", 615, 675],
  ["James Wilson", "HVAC consultation", "virtual", "t-jamie", 750, 825],
  ["Mia Davis", "Window quote", "visit", "t-alex", 780, 870],
  ["Oliver Brown", "Roof inspection", "visit", "t-sam", 570, 660],
]
for (let o = -21, n = 0; o <= 42; o++) {
  const date = addDays(today, o)
  const dow = toDate(date).getDay()
  if (o === 0 || dow === 0 || dow === 6 || (Math.abs(o) % 3 === 2)) continue
  const p = pool[n++ % pool.length]
  db.push(make(date, p[4], p[5], p[0], p[1], p[2], p[3]))
  if (Math.abs(o) % 4 === 1) {
    const q = pool[n++ % pool.length]
    if (q[3] !== p[3]) db.push(make(date, q[4] + 120, q[5] + 120, q[0], q[1], q[2], q[3]))
  }
}

/** Bookings and changes made in the demo survive a reload (the sample schedule itself is regenerated around today). */
const STORE = "axire.demo.appointments"
interface Overlay {
  created: Appointment[]
  patches: Record<string, Partial<Appointment>>
}
function readOverlay(): Overlay {
  try {
    return { created: [], patches: {}, ...(JSON.parse(localStorage.getItem(STORE) ?? "{}") as Partial<Overlay>) }
  } catch {
    return { created: [], patches: {} }
  }
}
function writeOverlay(o: Overlay) {
  try {
    localStorage.setItem(STORE, JSON.stringify(o))
  } catch {
    /* storage unavailable: changes last for this session only */
  }
}
{
  const overlay = readOverlay()
  for (const a of db) Object.assign(a, overlay.patches[a.id])
  db.push(...overlay.created)
}

const delay = () => new Promise((r) => setTimeout(r, 180))
const clone = (a: Appointment) => ({ ...a })

export async function listDemoAppointments(from: string, to: string) {
  await delay()
  return db.filter((a) => a.date >= from && a.date <= to).sort((a, b) => a.date.localeCompare(b.date) || a.startMinutes - b.startMinutes).map(clone)
}
export async function getDemoAppointment(id: string) {
  await delay()
  const a = db.find((x) => x.id === id)
  return a ? clone(a) : undefined
}

function assertFree(input: AppointmentInput, ignoreId?: string) {
  if (input.kind === "internal") return
  const clash = db.find((a) => a.id !== ignoreId && a.status !== "cancelled" && a.kind !== "internal" && a.ownerId === input.ownerId && a.date === input.date && a.startMinutes < input.endMinutes && input.startMinutes < a.endMinutes)
  if (clash) throw new ApiError(409, `${clash.ownerName} already has an appointment at that time.`)
}

export async function createDemoAppointment(input: AppointmentInput) {
  await delay()
  assertFree(input)
  const a = make(input.date, input.startMinutes, input.endMinutes, input.customerName, input.title, input.kind, input.ownerId, { address: input.address, id: `a-new-${Date.now().toString(36)}` })
  db.push(a)
  const overlay = readOverlay()
  writeOverlay({ ...overlay, created: [...overlay.created, a] })
  return clone(a)
}
export async function updateDemoAppointment(id: string, patch: Partial<AppointmentInput> & { status?: Appointment["status"] }) {
  await delay()
  const a = db.find((x) => x.id === id)
  if (!a) throw new ApiError(404, "Appointment not found")
  const next = { ...a, ...patch }
  if (next.status !== "cancelled") assertFree(next, id)
  const applied = { ...patch, ...(patch.ownerId ? { ownerName: owner(patch.ownerId).name } : {}) }
  Object.assign(a, applied)
  const overlay = readOverlay()
  if (a.id.startsWith("a-new-")) writeOverlay({ ...overlay, created: overlay.created.map((c) => (c.id === a.id ? { ...c, ...applied } : c)) })
  else writeOverlay({ ...overlay, patches: { ...overlay.patches, [a.id]: { ...overlay.patches[a.id], ...applied } } })
  return clone(a)
}
export async function listDemoTeam() {
  await delay()
  return demoTeam.map((t) => ({ ...t }))
}
