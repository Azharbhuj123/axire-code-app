import { ApiError } from "@/services/api/client"
import type { Integration } from "../types"

/** Sample integrations for the development demo session only (see get-integrations.ts). Connecting is simulated and saved in localStorage. */
const STORE = "axire.demo.integrations.v2"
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
  i("outlook", "Outlook Calendar", "Sync appointments with Microsoft 365 calendars.", "calendar", "calendar-email"),
  i("zoom", "Zoom", "Create Zoom meeting links for virtual visits.", "calendar", "calendar-email"),
  i("m365mail", "Microsoft 365 Mail", "Send customer updates from your Outlook address.", "mail", "calendar-email"),
  i("whatsapp", "WhatsApp Business", "Message customers on the channel they prefer.", "phone", "communication"),
  i("slack", "Slack", "Post new leads and escalations to your team channel.", "users", "communication"),
  i("paypal", "PayPal", "Let customers pay deposits and invoices with PayPal.", "wallet", "payments"),
  i("square", "Square", "Take card payments in person and online.", "wallet", "payments"),
  i("quickbooks", "QuickBooks Online", "Send invoices and payments to your books.", "chart", "accounting"),
  i("xero", "Xero", "Keep invoices, payments and customers in sync.", "chart", "accounting"),
  i("gdrive", "Google Drive", "Store signed contracts and job photos in Drive.", "document", "accounting"),
  i("dropbox", "Dropbox", "Back up documents and job files automatically.", "document", "accounting"),
  i("googleads", "Google Ads lead forms", "Pull leads from your ad campaigns into the pipeline.", "chart", "marketing"),
  i("metaads", "Meta lead ads", "Capture Facebook and Instagram leads instantly.", "users", "marketing"),
  i("angi", "Angi leads", "Receive marketplace leads and respond in seconds.", "users", "marketing"),
  i("mailchimp", "Mailchimp", "Add customers to newsletters and seasonal campaigns.", "mail", "marketing"),
  i("zapier", "Zapier", "Connect thousands of apps with no code.", "workflow", "other"),
  i("eagleview", "Roof measurements", "Order aerial roof reports and attach them to quotes.", "job", "other"),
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
  if (connect && account.trim().length < 3) throw new ApiError(422, "Enter the account details to connect.")
  it.connected = connect
  it.connectedAt = connect ? new Date().toISOString() : null
  it.account = connect ? account.trim() : ""
  it.lastTest = undefined
  save()
  return copy(it)
}

const testMessages: Record<string, string> = {
  gcal: "Calendar API reachable · 3 calendars found", gmeet: "Meet link created and cancelled", gmail: "Send-as address verified", gbp: "Business profile found · review link ready",
  facebook: "Page found · review link ready", stripe: "Key verified · test mode · 0 recent payments", sms: "Credentials valid · sending number verified", voice: "Number reachable · routing webhook responded",
  esign: "Sandbox key accepted", forms: "Sample lead delivered to your pipeline", webhooks: "Signed test event delivered · HTTP 200",
}
/** Simulated provider check. A real backend replaces this with an actual call to the provider's API. */
export async function testDemoConnection(id: string): Promise<Integration> {
  const started = Date.now()
  await new Promise((r) => setTimeout(r, 450 + Math.random() * 500))
  const it = db.find((x) => x.id === id)
  if (!it) throw new ApiError(404, "Integration not found")
  if (!it.connected) throw new ApiError(409, "Connect this integration before testing it.")
  it.lastTest = { ok: true, message: testMessages[id] ?? "Connection healthy", at: new Date().toISOString(), latencyMs: Date.now() - started }
  save()
  return copy(it)
}
export async function requestDemoIntegration(name: string) {
  await delay()
  if (name.trim().length < 2) throw new ApiError(422, "Tell us which tool you’d like to connect.")
  return { ok: true }
}
