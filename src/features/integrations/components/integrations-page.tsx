import { useState } from "react"
import { useSearchParams } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { pageTabBarClass, pageTabClass } from "@/components/layouts/page-tab-styles"
import { BusinessClock } from "@/components/shared/business-clock"
import { ErrorState } from "@/components/shared/error-state"
import { Icon } from "@/components/shared/icon"
import { PageHeader } from "@/components/shared/page-header"
import { filledField } from "@/features/onboarding/field-styles"
import { cn } from "@/lib/utils"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { useIntegrations, useRequestIntegration, useSetConnection, useStartOAuth, useTestConnection } from "../api/get-integrations"
import { accountLabel, connectors } from "../connectors"
import { categoryTabs, type Integration } from "../types"

function ConnectDialog({ item, onClose }: { item: Integration | null; onClose: () => void }) {
  const set = useSetConnection()
  const oauth = useStartOAuth()
  const [values, setValues] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const connector = item ? connectors[item.id] : undefined
  const reset = () => { setValues({}); setErrors({}); setFormError(null) }
  const close = () => { reset(); onClose() }

  const connect = () => {
    if (!item || !connector) return
    const found: Record<string, string> = {}
    for (const f of connector.fields) {
      const msg = f.validate(values[f.key] ?? "")
      if (msg) found[f.key] = msg
    }
    setErrors(found)
    if (Object.keys(found).length) return
    const label = accountLabel(connector, values)
    const done = () => { toast.add({ title: `${item.name} connected.`, description: "Run “Test connection” to confirm it works." }); close() }
    if (connector.auth === "oauth") {
      oauth.mutate({ id: item.id, account: label }, {
        onSuccess: ({ url }) => {
          if (url) return void (window.location.href = url)
          set.mutate({ id: item.id, connect: true, account: label }, { onSuccess: done, onError: (e) => setFormError(e.message) })
        },
        onError: (e) => setFormError(e.message),
      })
    } else set.mutate({ id: item.id, connect: true, account: label, fields: values }, { onSuccess: done, onError: (e) => setFormError(e.message) })
  }
  const busy = set.isPending || oauth.isPending

  return (
    <Dialog open={item !== null} onOpenChange={(o) => !o && close()}>
      <DialogContent showCloseButton={false} className="gap-0 rounded-2xl p-8 sm:max-w-[500px]">
        {item && connector && (
          <>
            <div className="flex items-start justify-between gap-4">
              <div>
                <DialogTitle className="text-2xl leading-8 font-semibold tracking-tight">Connect {item.name}</DialogTitle>
                <DialogDescription className="mt-1 text-xs text-muted-foreground">{item.description}</DialogDescription>
              </div>
              <button type="button" aria-label="Close" onClick={close} className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"><Icon name="close" size={20} /></button>
            </div>
            <div className="mt-6 space-y-4">
              {connector.fields.map((f) => (
                <div key={f.key} className="space-y-2">
                  <label htmlFor={`int-${f.key}`} className="block text-[11px] font-semibold">{f.label}</label>
                  <Input id={`int-${f.key}`} type={f.secret ? "password" : "text"} autoComplete="off" spellCheck={false} className={filledField} placeholder={f.placeholder} value={values[f.key] ?? ""} aria-invalid={!!errors[f.key]} onChange={(e) => { setValues((v) => ({ ...v, [f.key]: e.target.value })); setErrors((x) => ({ ...x, [f.key]: "" })); setFormError(null) }} />
                  {errors[f.key] ? <p role="alert" className="text-xs text-destructive">{errors[f.key]}</p> : f.hint && <p className="text-[11px] text-muted-foreground">{f.hint}</p>}
                </div>
              ))}
              {formError && <p role="alert" className="text-xs text-destructive">{formError}</p>}
              <p className="rounded-lg bg-muted px-3 py-2.5 text-[11px] leading-4 text-muted-foreground">{connector.auth === "oauth" ? `You’ll approve access with ${connector.provider}. We never see your password.` : "Credentials go straight to your server and are never saved in the browser."} Test mode only.</p>
            </div>
            <div className="mt-7 flex justify-end gap-3">
              <Button variant="secondary" className="w-[120px]" onClick={close}>Cancel</Button>
              <Button className="w-[170px]" disabled={busy} onClick={connect}>{busy ? "Connecting…" : connector.auth === "oauth" ? `Continue with ${connector.provider}` : "Connect"}</Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

function RequestDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const request = useRequestIntegration()
  const [name, setName] = useState("")
  const [error, setError] = useState<string | null>(null)
  const submit = () => request.mutate(name, { onSuccess: () => { toast.add({ title: "Request noted.", description: `We’ll consider “${name.trim()}” for the roadmap.` }); setName(""); setError(null); onOpenChange(false) }, onError: (e) => setError(e.message) })
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="gap-0 rounded-2xl p-8 sm:max-w-[480px]">
        <DialogTitle className="text-2xl leading-8 font-semibold tracking-tight">Request an integration</DialogTitle>
        <DialogDescription className="mt-1 text-xs text-muted-foreground">Your workflow shouldn’t have limits. Tell us what you’d like to connect.</DialogDescription>
        <div className="mt-6 space-y-2">
          <label htmlFor="int-request" className="block text-[11px] font-semibold">Tool or service</label>
          <Input id="int-request" className={filledField} placeholder="e.g. QuickBooks" value={name} onChange={(e) => { setName(e.target.value); setError(null) }} />
          {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
        </div>
        <div className="mt-7 flex justify-end gap-3">
          <Button variant="secondary" className="w-[120px]" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button className="w-[150px]" disabled={request.isPending} onClick={submit}>Send request</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

const details: Record<string, { enables: string[]; setup: string; popular?: boolean }> = {
  gcal: { enables: ["Two-way appointment sync", "Team availability"], setup: "2 min", popular: true },
  gmeet: { enables: ["Meet links on virtual bookings", "Calendar invites"], setup: "1 min" },
  gmail: { enables: ["Send from your own address", "Replies land in your inbox"], setup: "2 min", popular: true },
  sms: { enables: ["Appointment reminders", "Missed-call text-back"], setup: "5 min" },
  voice: { enables: ["AI receptionist on your number", "Call routing & handoff"], setup: "10 min", popular: true },
  stripe: { enables: ["Deposit & balance payments", "Refunds from invoices"], setup: "5 min", popular: true },
  esign: { enables: ["Legally trackable signatures", "Audit trail on contracts"], setup: "5 min" },
  gbp: { enables: ["Review links in requests", "Reply to reviews"], setup: "3 min" },
  facebook: { enables: ["Facebook review invites", "Page messages"], setup: "3 min" },
  forms: { enables: ["Website leads into your pipeline", "AI follow-up on new leads"], setup: "4 min" },
  webhooks: { enables: ["Events to other systems", "Custom email routing"], setup: "8 min" },
  outlook: { enables: ["Two-way calendar sync", "Team availability"], setup: "2 min" },
  zoom: { enables: ["Zoom links on virtual bookings", "Auto-cancel with the booking"], setup: "2 min" },
  m365mail: { enables: ["Send from your Outlook address", "Replies stay in your inbox"], setup: "2 min" },
  whatsapp: { enables: ["Reminders & follow-ups on WhatsApp", "Two-way customer chat"], setup: "10 min" },
  slack: { enables: ["New-lead alerts in a channel", "Escalation pings"], setup: "2 min", popular: true },
  paypal: { enables: ["PayPal at checkout", "Deposits and refunds"], setup: "5 min" },
  square: { enables: ["Card payments in person", "Deposits and refunds"], setup: "5 min" },
  quickbooks: { enables: ["Invoices & payments sync", "Customer sync"], setup: "4 min", popular: true },
  xero: { enables: ["Invoices & payments sync", "Tax rates"], setup: "4 min" },
  gdrive: { enables: ["Signed contracts in Drive", "Job photo folders"], setup: "2 min" },
  dropbox: { enables: ["Document backup", "Shared job folders"], setup: "2 min" },
  googleads: { enables: ["Leads straight into the pipeline", "AI follow-up in seconds"], setup: "5 min", popular: true },
  metaads: { enables: ["Facebook & Instagram lead capture", "Instant AI follow-up"], setup: "5 min" },
  angi: { enables: ["Marketplace leads in your pipeline", "Respond before competitors"], setup: "3 min" },
  mailchimp: { enables: ["Customer newsletters", "Seasonal campaigns"], setup: "3 min" },
  zapier: { enables: ["Connect 6,000+ apps", "Trigger Zaps from events"], setup: "4 min" },
  eagleview: { enables: ["Aerial roof reports", "Measurements on quotes"], setup: "5 min" },
}

export default function IntegrationsPage() {
  const [timezone, setTimezone] = useBusinessTimezone()
  const [params, setParams] = useSearchParams()
  const category = params.get("category") ?? "all"
  const { data, isLoading, error, refetch } = useIntegrations()
  const disconnect = useSetConnection()
  const test = useTestConnection()
  const [testingId, setTestingId] = useState<string | null>(null)
  const runTest = (x: Integration) => { setTestingId(x.id); test.mutate(x.id, { onSettled: () => setTestingId(null), onError: (e) => toast.add({ title: `${x.name} test failed`, description: e.message }) }) }
  const [connecting, setConnecting] = useState<Integration | null>(null)
  const [requesting, setRequesting] = useState(false)
  const [q, setQ] = useState("")
  const needle = q.trim().toLowerCase()
  const list = (data ?? []).filter((x) => (category === "all" || x.category === category) && (!needle || x.name.toLowerCase().includes(needle) || x.description.toLowerCase().includes(needle)))
  const connectedCount = data?.filter((x) => x.connected).length ?? 0

  return (
    <>
      <PageHeader title="Integrations" description="Your tools, working better together." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <nav aria-label="Integration categories" className={cn(pageTabBarClass, "mb-0")}>
        {categoryTabs.map((t) => (
          <button key={t.value} type="button" aria-current={category === t.value ? "page" : undefined} className={pageTabClass(category === t.value)} onClick={() => setParams(t.value === "all" ? {} : { category: t.value }, { replace: true })}>{t.label}</button>
        ))}
      </nav>
        <label className="relative block w-full sm:ml-auto sm:w-[320px]">
        <span className="sr-only">Search integrations</span>
        <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search integrations" className="h-10 w-full rounded-lg border border-border bg-card pr-3 pl-10 text-xs outline-none placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:ring-1 focus-visible:ring-foreground" />
        </label>

      </div>


      <Card className="mb-4 flex-row flex-wrap items-center gap-x-8 gap-y-3 px-5 py-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-success"><Icon name="link" size={20} /></span>
        <div className="min-w-[240px] flex-1">
          <p className="text-[13px] font-semibold">Your integrations start here.</p>
          <p className="mt-1 text-xs text-muted-foreground">{connectedCount === 0 ? "No services are connected in this demo. Connections are simulated and never share real data." : "Connections are simulated. Nothing leaves this workspace."}</p>
        </div>
        <dl className="flex gap-8">
          {[["Connected", String(connectedCount)], ["Available", String((data?.length ?? 0) - connectedCount)], ["Total", String(data?.length ?? 0)]].map(([k, v]) => (
            <div key={k}><dd className="text-2xl leading-7 font-semibold tabular-nums">{v}</dd><dt className="mt-0.5 text-[10px] text-muted-foreground">{k}</dt></div>
          ))}
        </dl>
      </Card>

      {error ? (
        <ErrorState title="We couldn’t load integrations" description="Check your connection and try again." details={error.message} onRetry={() => void refetch()} />
      ) : isLoading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((n) => <Skeleton key={n} className="h-40" />)}</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((x) => (
            <Card key={x.id} className="gap-0 p-4">
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted"><Icon name={x.icon} size={20} /></span>
                <h3 className="text-[15px] font-semibold">{x.name}</h3>
                {details[x.id]?.popular && <Badge variant="warning" className="ml-auto h-[20px] text-[9px]">Popular</Badge>}
              </div>
              <p className="mt-3 text-xs leading-5 text-muted-foreground">{x.description}</p>
              {details[x.id] && (
                <ul className="mt-2.5 space-y-1 text-[11px]">
                  {details[x.id].enables.map((e) => <li key={e} className="flex items-center gap-2"><Icon name="check" size={13} className="text-success" />{e}</li>)}
                </ul>
              )}
              {x.connected && x.lastTest && <p className={cn("mt-2.5 text-[11px] font-medium", x.lastTest.ok ? "text-success" : "text-destructive")}>{x.lastTest.ok ? "✓" : "✕"} {x.lastTest.message} · {x.lastTest.latencyMs} ms</p>}
              {x.connected && <p className="mt-2.5 text-[11px] text-muted-foreground">Linked to {x.account} · {x.connectedAt ? new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(new Date(x.connectedAt)) : ""}</p>}
              <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                <span className="flex items-center gap-2"><Badge variant={x.connected ? "success" : "neutral"} className="h-[25px] text-[10px]">{x.connected ? "● Connected" : "Not connected"}</Badge>{!x.connected && details[x.id] && <span className="text-[10px] text-muted-foreground">{details[x.id].setup} setup</span>}</span>
                {x.connected ? (
                  <span className="flex gap-2">
                    <Button variant="secondary" size="sm" disabled={testingId === x.id} onClick={() => runTest(x)}>{testingId === x.id ? "Testing…" : "Test connection"}</Button>
                    <Button variant="secondary" size="sm" disabled={disconnect.isPending} onClick={() => disconnect.mutate({ id: x.id, connect: false, account: "" }, { onSuccess: () => toast.add({ title: `${x.name} disconnected.` }) })}>Disconnect</Button>
                  </span>
                ) : (
                  <Button size="sm" onClick={() => setConnecting(x)}>Connect</Button>
                )}
              </div>
            </Card>
          ))}
          {list.length === 0 && <p className="col-span-full rounded-xl border border-dashed border-border px-6 py-10 text-center text-xs text-muted-foreground">No integrations match “{q}”.</p>}
          {category === "all" && !needle && (
            <Card className="gap-0 p-5">
              <h3 className="text-lg font-semibold">Need something else?</h3>
              <p className="mt-2 text-xs text-muted-foreground">Your workflow shouldn’t have limits.</p>
              <Button variant="secondary" className="mt-auto w-fit" onClick={() => setRequesting(true)}>Request integration</Button>
            </Card>
          )}
        </div>
      )}
      <ConnectDialog item={connecting} onClose={() => setConnecting(null)} />
      <RequestDialog open={requesting} onOpenChange={setRequesting} />
    </>
  )
}
