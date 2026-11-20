import { ApiError } from "@/services/api/client"
import type { Integration } from "../types"

/** Sample integrations for the development demo session only (see get-integrations.ts). Connecting is simulated and saved in localStorage. */
const STORE = "axire.demo.integrations"
const i = (id: string, name: string, description: string, icon: Integration["icon"], category: Integration["category"]): Integration => ({ id, name, description, icon, category, connected: false, connectedAt: null, account: "" })
const seed: Integration[] = [
  i("gcal", "Google Calendar", "Sync availability and customer appointments.", "calendar", "calendar-email"),
  i("gmeet", "Google Meet", "Create virtual meeting links for bookings.", "calendar", "calendar-email"),
  i("gmail", "Gmail", "Send customer updates from your inbox.", "mail", "calendar-email"),
  i("sms", "SMS provider", "Deliver reminders and customer follow-ups.", "phone", "communication"),
  i("voice", "Voice / telephony", "Connect your business number and call routing.", "phone", "communication"),
  i("stripe", "Stripe", "Collect deposits, balances and refunds.", "wallet", "payments"),
  i("esign", "E-signature provider", "Request secure signatures and audit trails.", "document", "other"),
  i("gbp", "Google Business Profile", "Share your Google review destination.", "star", "other"),
  i("facebook", "Facebook", "Invite customers to your Facebook review page.", "star", "other"),
  i("forms", "Website lead forms", "Capture inquiries from your website.", "document", "other"),
  i("webhooks", "Email & webhooks", "Connect additional systems with events.", "workflow", "other"),
]
function load(): Integration[] {
  try {
    const raw = localStorage.getItem(STORE)
    if (raw) return JSON.parse(raw) as Integration[]
  } catch {
    /* fall back to the sample data */
  }
  return seed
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

export async function listDemoIntegrations() { await delay(); return copy(db) }
export async function setDemoConnection(id: string, connect: boolean, account: string): Promise<Integration> {
  await delay()
  const it = db.find((x) => x.id === id)
  if (!it) throw new ApiError(404, "Integration not found")
  if (connect && !/^\S+@\S+\.\S+$|^[\w.-]{3,}$/.test(account.trim())) throw new ApiError(422, "Enter the account to connect, like an email address.")
  it.connected = connect
  it.connectedAt = connect ? new Date().toISOString() : null
  it.account = connect ? account.trim() : ""
  save()
  return copy(it)
}
export async function requestDemoIntegration(name: string) {
  await delay()
  if (name.trim().length < 2) throw new ApiError(422, "Tell us which tool you’d like to connect.")
  return { ok: true }
}
