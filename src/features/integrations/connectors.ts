/**
 * What each connector needs before it can be linked. Secrets are never kept in the browser:
 * they are posted once to the backend (POST /integrations/:id/connect), which stores them server-side.
 * OAuth connectors skip the form: the backend returns the provider's consent URL (POST /integrations/:id/oauth/start).
 */
export interface ConnectorField {
  key: string
  label: string
  placeholder: string
  secret?: boolean
  hint?: string
  validate: (value: string) => string | null
}

export interface Connector {
  provider: string
  auth: "oauth" | "credentials"
  fields: ConnectorField[]
  /** What "Test connection" checks, shown to the person running it. */
  testLabel: string
}

const required = (what: string) => (v: string) => (v.trim().length < 3 ? `Enter ${what}.` : null)
const email = (v: string) => (/^\S+@\S+\.\S+$/.test(v.trim()) ? null : "Enter the account email address.")
const phone = (v: string) => (/^\+?[\d\s().-]{7,}$/.test(v.trim()) ? null : "Enter the phone number with country code.")

const google = (what: string): Connector => ({ provider: "Google", auth: "oauth", fields: [{ key: "account", label: "Google account", placeholder: "you@company.com", validate: email, hint: "You’ll be sent to Google to approve access." }], testLabel: what })

const microsoft = (what: string): Connector => ({ provider: "Microsoft", auth: "oauth", fields: [{ key: "account", label: "Microsoft account", placeholder: "you@company.com", validate: email, hint: "You’ll be sent to Microsoft to approve access." }], testLabel: what })
const oauthApp = (provider: string, label: string, placeholder: string, what: string): Connector => ({ provider, auth: "oauth", fields: [{ key: "account", label, placeholder, validate: required(`the ${label.toLowerCase()}`) }], testLabel: what })
const apiKey = (provider: string, what: string, hint?: string, pattern?: RegExp, patternMsg?: string): Connector => ({
  provider, auth: "credentials", testLabel: what,
  fields: [{ key: "apiKey", label: "API key", placeholder: "••••••••", secret: true, hint, validate: (v) => (pattern ? (pattern.test(v.trim()) ? null : (patternMsg ?? "That key doesn’t look right.")) : v.trim().length >= 12 ? null : "API keys are at least 12 characters.") }],
})

export const connectors: Record<string, Connector> = {
  outlook: microsoft("Reads your calendars and checks free/busy"),
  m365mail: microsoft("Checks the send-as address and mailbox access"),
  zoom: oauthApp("Zoom", "Zoom account", "you@company.com", "Creates and deletes a test meeting"),
  slack: oauthApp("Slack", "Workspace", "evergreen.slack.com", "Posts a test message to the chosen channel"),
  quickbooks: oauthApp("QuickBooks", "Company", "Evergreen Home Services", "Reads the chart of accounts"),
  xero: oauthApp("Xero", "Organisation", "Evergreen Home Services", "Reads the organisation and tax rates"),
  gdrive: google("Creates and removes a test folder"),
  googleads: google("Reads lead form submissions from your account"),
  dropbox: oauthApp("Dropbox", "Dropbox account", "you@company.com", "Writes and removes a test file"),
  metaads: { provider: "Meta", auth: "oauth", fields: [{ key: "account", label: "Facebook page", placeholder: "Evergreen Home Services", validate: required("the page name") }], testLabel: "Reads lead forms and test leads" },
  whatsapp: {
    provider: "WhatsApp Business", auth: "credentials", testLabel: "Verifies the token and the sending number",
    fields: [
      { key: "number", label: "Business number", placeholder: "+1 512 555 0142", validate: phone },
      { key: "accessToken", label: "Access token", placeholder: "••••••••", secret: true, validate: (v) => (v.trim().length >= 20 ? null : "Access tokens are at least 20 characters.") },
    ],
  },
  paypal: {
    provider: "PayPal", auth: "credentials", testLabel: "Verifies the sandbox credentials",
    fields: [
      { key: "clientId", label: "Sandbox client ID", placeholder: "A…", validate: required("the client ID") },
      { key: "secret", label: "Sandbox secret", placeholder: "••••••••", secret: true, hint: "Sandbox only while testing.", validate: (v) => (v.trim().length >= 12 ? null : "Secrets are at least 12 characters.") },
    ],
  },
  square: apiKey("Square", "Verifies the sandbox token and lists locations", "Use a sandbox access token while testing.", /^EAAA[A-Za-z0-9_-]{10,}$/, "Sandbox tokens start with EAAA."),
  angi: apiKey("Angi", "Verifies the key and fetches a sample lead"),
  mailchimp: apiKey("Mailchimp", "Verifies the key and lists audiences", "Looks like abc123…-us21.", /^[a-f0-9]{16,}-[a-z]{2}\d{1,2}$/i, "Mailchimp keys end with a data centre, like -us21."),
  zapier: { provider: "Zapier", auth: "credentials", testLabel: "Posts a sample event to your Zap", fields: [{ key: "url", label: "Catch hook URL", placeholder: "https://hooks.zapier.com/hooks/catch/…", validate: (v) => (/^https:\/\/hooks\.zapier\.com\/\S+/.test(v.trim()) ? null : "Enter your Zapier catch-hook URL (https://hooks.zapier.com/…).") }] },
  eagleview: apiKey("Roof measurements", "Verifies the key and checks report credits"),
  gcal: google("Reads your calendars and checks free/busy"),
  gmeet: google("Creates and cancels a test meeting link"),
  gmail: google("Checks the send-as address and inbox access"),
  gbp: google("Reads your business profile and review link"),
  facebook: { provider: "Facebook", auth: "oauth", fields: [{ key: "account", label: "Facebook page", placeholder: "Evergreen Home Services", validate: required("the page name") }], testLabel: "Reads the page and its review link" },
  stripe: {
    provider: "Stripe", auth: "credentials", testLabel: "Verifies the key and lists recent test payments",
    fields: [{ key: "secretKey", label: "Secret key (test mode)", placeholder: "sk_test_…", secret: true, hint: "Use a restricted test key. Live keys (sk_live_) are refused while testing.", validate: (v) => (/^(sk|rk)_test_[A-Za-z0-9]{8,}$/.test(v.trim()) ? null : "Enter a Stripe test key that starts with sk_test_ or rk_test_.") }],
  },
  sms: {
    provider: "SMS provider", auth: "credentials", testLabel: "Verifies credentials and the sending number",
    fields: [
      { key: "accountId", label: "Account ID", placeholder: "AC…", validate: required("the account ID") },
      { key: "authToken", label: "Auth token", placeholder: "••••••••", secret: true, validate: (v) => (v.trim().length >= 12 ? null : "Auth tokens are at least 12 characters.") },
      { key: "from", label: "Sending number", placeholder: "+1 512 555 0142", validate: phone },
    ],
  },
  voice: {
    provider: "Telephony", auth: "credentials", testLabel: "Checks the number and call-routing webhook",
    fields: [
      { key: "number", label: "Business number", placeholder: "+1 512 555 0142", validate: phone },
      { key: "apiKey", label: "API key", placeholder: "••••••••", secret: true, validate: (v) => (v.trim().length >= 12 ? null : "API keys are at least 12 characters.") },
    ],
  },
  esign: { provider: "E-signature", auth: "credentials", testLabel: "Verifies the key and creates a sandbox envelope", fields: [{ key: "apiKey", label: "Sandbox API key", placeholder: "••••••••", secret: true, validate: (v) => (v.trim().length >= 12 ? null : "API keys are at least 12 characters.") }] },
  forms: { provider: "Website forms", auth: "credentials", testLabel: "Sends a sample lead to your pipeline", fields: [{ key: "domain", label: "Website domain", placeholder: "www.evergreen.example", validate: (v) => (/^[\w.-]+\.[a-z]{2,}$/i.test(v.trim()) ? null : "Enter a domain like www.example.com.") }] },
  webhooks: { provider: "Webhooks", auth: "credentials", testLabel: "Posts a signed test event to your endpoint", fields: [{ key: "url", label: "Endpoint URL", placeholder: "https://example.com/hooks/axire", validate: (v) => (/^https:\/\/\S+\.\S+/.test(v.trim()) ? null : "Enter an https:// URL.") }] },
}

/** A safe label to show after connecting: never the secret itself. */
export function accountLabel(c: Connector, values: Record<string, string>) {
  const first = c.fields.find((f) => !f.secret) ?? c.fields[0]
  const v = values[first.key]?.trim() ?? ""
  const secret = c.fields.find((f) => f.secret)
  return secret && values[secret.key] ? `${v ? `${v} · ` : ""}${secret.label.split(" ")[0]} •••• ${values[secret.key].trim().slice(-4)}` : v
}
