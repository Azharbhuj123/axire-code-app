import { ApiError } from "@/services/api/client"
import type { BusinessSettings, TeamMember } from "../types"
import { presets } from "../types"

/** Sample business settings for the development demo session only (see get-settings.ts). Saved in localStorage so the demo survives reloads. */
const STORE = "axire.demo.settings"
const seed: BusinessSettings = {
  profile: {
    name: "Evergreen Home Services", industry: "Roofing & home improvement", email: "hello@evergreen.example", phone: "+1 (512) 555-0142", address: "1200 South Congress Ave, Austin, TX 78704",
    categories: "Roofing · Gutters · Repairs · Inspections", serviceArea: "Austin + 30-mile radius", timezone: "America/Chicago", currency: "USD ($)", dateFormat: "MM/DD/YYYY", locale: "English (US)",
    hours: "Monday–Friday 8:00 AM–5:00 PM · Saturday 9:00 AM–1:00 PM", hoursNote: "Sunday closed · Holiday schedule: Thanksgiving, Christmas Day",
  },
  preferences: { customerNotifications: true, ownerAlerts: true, twoFactor: true },
  team: [
    { id: "m-alex", name: "Alex Morgan", email: "alex@evergreen.example", role: "Owner", ...presets.Owner, security: "2FA enabled" },
    { id: "m-jamie", name: "Jamie Lee", email: "jamie@evergreen.example", role: "Manager", crm: "Full", finance: "View", jobs: "Full", settings: "Limited", security: "Invite accepted" },
    { id: "m-sam", name: "Sam Rivera", email: "sam@evergreen.example", role: "Technician", ...presets.Technician, security: "Invite accepted" },
    { id: "m-taylor", name: "Taylor Reed", email: "taylor@evergreen.example", role: "Office admin", crm: "Full", finance: "Limited", jobs: "View", settings: "None", security: "Invite pending" },
  ],
}
function load(): BusinessSettings {
  try {
    const raw = localStorage.getItem(STORE)
    if (raw) return JSON.parse(raw) as BusinessSettings
  } catch {
    /* fall back to the sample data */
  }
  return JSON.parse(JSON.stringify(seed)) as BusinessSettings
}
const db = load()
const save = () => {
  try {
    localStorage.setItem(STORE, JSON.stringify(db))
  } catch {
    /* storage unavailable: changes last for this session only */
  }
}
const delay = () => new Promise((r) => setTimeout(r, 180))
const copy = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T

export async function getDemoSettings() { await delay(); return copy(db) }
export async function saveDemoSettings(patch: Partial<Pick<BusinessSettings, "profile" | "preferences">>) {
  await delay()
  if (patch.profile) {
    if (patch.profile.name.trim().length < 2) throw new ApiError(422, "Enter your business name.")
    if (!/^\S+@\S+\.\S+$/.test(patch.profile.email)) throw new ApiError(422, "Enter a valid business email.")
    db.profile = patch.profile
  }
  if (patch.preferences) db.preferences = patch.preferences
  save()
  return copy(db)
}
export async function saveDemoMember(member: Omit<TeamMember, "id" | "security"> & { id?: string }) {
  await delay()
  if (member.name.trim().length < 2) throw new ApiError(422, "Enter the team member’s name.")
  if (!/^\S+@\S+\.\S+$/.test(member.email)) throw new ApiError(422, "Enter a valid email address.")
  if (db.team.some((m) => m.email.toLowerCase() === member.email.toLowerCase() && m.id !== member.id)) throw new ApiError(409, "Someone with that email is already on the team.")
  const existing = member.id ? db.team.find((m) => m.id === member.id) : undefined
  if (existing) {
    if (existing.role === "Owner" && member.role !== "Owner") throw new ApiError(409, "The workspace needs an owner. Transfer ownership first.")
    Object.assign(existing, member)
  } else db.team.push({ ...member, id: `m-${Date.now().toString(36)}`, security: "Invite pending" })
  save()
  return copy(db)
}
export async function removeDemoMember(id: string) {
  await delay()
  const m = db.team.find((x) => x.id === id)
  if (!m) throw new ApiError(404, "Team member not found")
  if (m.role === "Owner") throw new ApiError(409, "You can’t remove the owner.")
  db.team = db.team.filter((x) => x.id !== id)
  save()
  return copy(db)
}
