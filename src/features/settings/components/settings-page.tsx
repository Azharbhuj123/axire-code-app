import { useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/toast"
import { cardTableHead, cardTablePanel } from "@/components/data-table/card-table-styles"
import { Dropdown } from "@/components/forms/dropdown"
import { pageTabBarClass, pageTabClass } from "@/components/layouts/page-tab-styles"
import { BusinessClock } from "@/components/shared/business-clock"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { ErrorState } from "@/components/shared/error-state"
import { Icon } from "@/components/shared/icon"
import { PageHeader } from "@/components/shared/page-header"
import { ThemeSwitcher } from "@/components/shared/theme-switcher"
import { DownloadAppButton } from "@/components/shared/download-app-button"
import { InstallAppButton } from "@/components/shared/install-app-button"
import { TimePicker } from "@/features/calendar/components/time-picker"
import { filledField } from "@/features/onboarding/field-styles"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { cn } from "@/lib/utils"
import { useRemoveMember, useSaveMember, useSaveSettings, useSettings } from "../api/get-settings"
import { accessLevels, defaultChannels, defaultWeekHours, notificationEvents, presets, retentionOptions, roles, type Access, type BusinessSettings, type Role, type TeamMember } from "../types"

const tabs = [
  { value: "profile", label: "Business profile" },
  { value: "team", label: "Team & permissions" },
  { value: "billing", label: "Subscription & billing" },
  { value: "settings", label: "Settings" },
] as const
const opts = (l: readonly string[]) => l.map((v) => ({ value: v, label: v }))
const timezones = ["America/Chicago", "America/New_York", "America/Denver", "America/Los_Angeles", "Europe/London", "Asia/Karachi", "Australia/Sydney"]

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-[11px] font-semibold">{label}</label>
      {children}
    </div>
  )
}

function ProfileTab({ data }: { data: BusinessSettings }) {
  const save = useSaveSettings()
  const [p, setP] = useState(() => ({ ...data.profile, weekHours: data.profile.weekHours ?? defaultWeekHours }))
  const dirty = JSON.stringify(p) !== JSON.stringify({ ...data.profile, weekHours: data.profile.weekHours ?? defaultWeekHours })
  const set = (patch: Partial<typeof p>) => setP((x) => ({ ...x, ...patch }))
  const setDay = (i: number, patch: Partial<(typeof p.weekHours)[number]>) => set({ weekHours: p.weekHours.map((d, n) => (n === i ? { ...d, ...patch } : d)) })
  const doSave = () => save.mutate({ profile: p }, { onSuccess: () => toast.add({ title: "Settings saved." }), onError: (e) => toast.add({ title: "Couldn’t save", description: e.message }) })
  const text = (id: keyof typeof p, label: string, type = "text") => (
    <Field label={label} id={`bp-${id}`}><Input id={`bp-${id}`} type={type} className={filledField} value={String(p[id] ?? "")} onChange={(e) => set({ [id]: e.target.value })} /></Field>
  )
  const required = [p.name, p.industry, p.email, p.phone, p.address, p.categories, p.serviceArea, p.hours]
  const complete = Math.round((required.filter((v) => v.trim().length > 0).length / required.length) * 100)

  return (
    <div className="space-y-5">
      <Card className="flex-row flex-wrap items-center justify-between gap-4 p-5">
        <div className="min-w-[220px] flex-1">
          <h2 className="text-xl font-semibold">Business profile</h2>
          <p className="mt-1 text-xs text-muted-foreground">These details appear on quotes, contracts and invoices.</p>
          <div className="mt-3 flex items-center gap-3"><div className="h-1.5 w-40 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Profile completeness" aria-valuenow={complete} aria-valuemin={0} aria-valuemax={100}><div className="h-full rounded-full bg-primary" style={{ width: `${complete}%` }} /></div><span className="text-[11px] text-muted-foreground">{complete}% complete</span></div>
        </div>
        <Button className="w-[150px]" disabled={!dirty || save.isPending} onClick={doSave}>{save.isPending ? "Saving…" : dirty ? "Save settings" : "Settings saved"}</Button>
      </Card>

      <Card className="gap-0 p-6">
        <h3 className="text-[17px] font-semibold">Business information</h3>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">{text("name", "Business name")}{text("industry", "Industry")}{text("email", "Business email", "email")}{text("phone", "Business phone", "tel")}</div>
      </Card>

      <Card className="gap-0 p-6">
        <h3 className="text-[17px] font-semibold">Location & services</h3>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">{text("address", "Business address")}</div>
          {text("categories", "Service categories")}{text("serviceArea", "Service area")}
        </div>
      </Card>

      <Card className="gap-0 p-6">
        <h3 className="text-[17px] font-semibold">Regional preferences</h3>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Timezone" id="bp-timezone"><Dropdown id="bp-timezone" className={filledField} value={p.timezone} onChange={(v) => set({ timezone: v })} options={opts(timezones)} /></Field>
          <Field label="Currency" id="bp-currency"><Dropdown id="bp-currency" className={filledField} value={p.currency} onChange={(v) => set({ currency: v })} options={opts(["USD ($)", "CAD ($)", "GBP (£)", "EUR (€)", "AUD ($)"])} /></Field>
          <Field label="Date format" id="bp-date"><Dropdown id="bp-date" className={filledField} value={p.dateFormat} onChange={(v) => set({ dateFormat: v })} options={opts(["MM/DD/YYYY", "DD/MM/YYYY", "YYYY-MM-DD"])} /></Field>
          <Field label="Locale" id="bp-locale"><Dropdown id="bp-locale" className={filledField} value={p.locale} onChange={(v) => set({ locale: v })} options={opts(["English (US)", "English (UK)", "Español"])} /></Field>
        </div>
      </Card>

      <Card className="gap-0 p-6">
        <h3 className="text-[17px] font-semibold">Business hours</h3>
        <p className="mt-1 text-xs text-muted-foreground">Used by the AI receptionist and appointment booking.</p>
        <ul className="mt-5 divide-y divide-border">
          {p.weekHours.map((d, i) => (
            <li key={d.day} className="flex flex-wrap items-center gap-4 py-3 first:pt-0 last:pb-0">
              <label className="flex w-40 cursor-pointer items-center gap-3 text-xs font-medium"><Switch checked={!d.closed} onCheckedChange={(on) => setDay(i, { closed: !on })} aria-label={`${d.day} open`} />{d.day}</label>
              {d.closed ? <span className="text-xs text-muted-foreground">Closed</span> : (
                <div className="flex items-center gap-2"><div className="w-[130px]"><TimePicker value={String(d.open)} onChange={(v) => setDay(i, { open: Number(v) })} /></div><span className="text-xs text-muted-foreground">to</span><div className="w-[130px]"><TimePicker value={String(d.close)} onChange={(v) => setDay(i, { close: Number(v) })} invalid={d.close <= d.open} /></div>{d.close <= d.open && <span role="alert" className="text-[11px] text-destructive">Closing must be after opening</span>}</div>
              )}
            </li>
          ))}
        </ul>
        <div className="mt-5">{text("hoursNote", "Closures & holidays")}</div>
      </Card>
    </div>
  )
}

function PreferencesCard({ data, compact }: { data: BusinessSettings; compact?: boolean }) {
  const save = useSaveSettings()
  const prefs = data.preferences
  const toggle = (k: keyof typeof prefs) => (v: boolean) => save.mutate({ preferences: { ...prefs, [k]: v } }, { onSuccess: () => toast.add({ title: "Preference saved." }), onError: (e) => toast.add({ title: "Couldn’t save", description: e.message }) })
  const rows: ["customerNotifications" | "ownerAlerts" | "twoFactor", string, string][] = [
    ["customerNotifications", "Customer notifications", "Email + SMS demo"],
    ["ownerAlerts", "Owner alerts", "Escalations + urgent leads"],
    ["twoFactor", "Two-factor authentication", "Enabled for owner"],
  ]
  return (
    <ul className={cn("space-y-5", compact ? "mt-5" : "mt-6")}>
      {rows.map(([k, title, detail]) => (
        <li key={k} className="flex items-center justify-between gap-4">
          <div><p className="text-[13px] font-semibold">{title}</p><p className="mt-1 text-[11px] text-muted-foreground">{prefs[k] ? detail : "Off"}</p></div>
          <Switch checked={prefs[k]} disabled={save.isPending} onCheckedChange={toggle(k)} aria-label={title} />
        </li>
      ))}
    </ul>
  )
}

function MemberDialog({ member, open, onClose }: { member: TeamMember | "new" | null; open: boolean; onClose: () => void }) {
  const save = useSaveMember()
  const remove = useRemoveMember()
  const editing = member && member !== "new" ? member : null
  const [f, setF] = useState({ name: editing?.name ?? "", email: editing?.email ?? "", role: (editing?.role ?? "Technician") as Role, crm: (editing?.crm ?? presets.Technician.crm) as Access, finance: (editing?.finance ?? presets.Technician.finance) as Access, jobs: (editing?.jobs ?? presets.Technician.jobs) as Access, settings: (editing?.settings ?? presets.Technician.settings) as Access })
  const [error, setError] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const set = (p: Partial<typeof f>) => { setF((x) => ({ ...x, ...p })); setError(null) }
  const submit = () => save.mutate({ id: editing?.id, ...f }, { onSuccess: () => { toast.add({ title: editing ? "Team member updated." : `Invite sent to ${f.email}.`, description: editing ? undefined : "Demo only — no email is sent." }); onClose() }, onError: (e) => setError(e.message) })
  const access = (k: "crm" | "finance" | "jobs" | "settings", label: string) => (
    <Field label={label} id={`m-${k}`}><Dropdown id={`m-${k}`} className={filledField} value={f[k]} onChange={(v) => set({ [k]: v as Access })} options={opts(accessLevels)} /></Field>
  )
  return (
    <>
      <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
        <DialogContent showCloseButton={false} className="max-h-[92svh] gap-0 overflow-y-auto rounded-2xl p-8 sm:max-w-[560px]">
          <div className="flex items-start justify-between gap-4">
            <div><DialogTitle className="text-2xl leading-8 font-semibold tracking-tight">{editing ? "Edit team member" : "Invite team member"}</DialogTitle><DialogDescription className="mt-1 text-xs text-muted-foreground">Roles set sensible defaults. Fine-tune access per area.</DialogDescription></div>
            <button type="button" aria-label="Close" onClick={onClose} className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"><Icon name="close" size={20} /></button>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field label="Name" id="m-name"><Input id="m-name" className={filledField} value={f.name} onChange={(e) => set({ name: e.target.value })} /></Field>
            <Field label="Email" id="m-email"><Input id="m-email" type="email" className={filledField} value={f.email} onChange={(e) => set({ email: e.target.value })} /></Field>
            <div className="sm:col-span-2"><Field label="Role" id="m-role"><Dropdown id="m-role" className={filledField} value={f.role} onChange={(v) => set({ role: v as Role, ...presets[v as Role] })} options={opts(roles)} /></Field></div>
            {access("crm", "CRM")}{access("finance", "Finance")}{access("jobs", "Jobs")}{access("settings", "Settings")}
          </div>
          {error && <p role="alert" className="mt-4 text-xs text-destructive">{error}</p>}
          <div className="mt-7 flex items-center gap-3">
            {editing && editing.role !== "Owner" && <Button variant="secondary" onClick={() => setConfirming(true)}>Remove</Button>}
            <div className="ml-auto flex gap-3"><Button variant="secondary" className="w-[110px]" onClick={onClose}>Cancel</Button><Button className="w-[150px]" disabled={save.isPending} onClick={submit}>{save.isPending ? "Saving…" : editing ? "Save changes" : "Send invite"}</Button></div>
          </div>
        </DialogContent>
      </Dialog>
      <ConfirmDialog open={confirming} onOpenChange={setConfirming} title={`Remove ${editing?.name ?? "this member"}?`} description="They lose access immediately. Their past work stays on the record." confirmLabel="Remove member" onConfirm={() => editing && remove.mutate(editing.id, { onSuccess: () => { toast.add({ title: "Team member removed." }); onClose() }, onError: (e) => toast.add({ title: "Couldn’t remove", description: e.message }) })} />
    </>
  )
}

function SettingsTab({ data, onEditProfile }: { data: BusinessSettings; onEditProfile: () => void }) {
  const save = useSaveSettings()
  const channels = data.preferences.channels ?? defaultChannels
  const retention = data.preferences.retention ?? "24 months"
  const fail = (e: Error) => toast.add({ title: "Couldn’t save", description: e.message })
  const setChannel = (event: string, ch: "email" | "sms" | "push", on: boolean) =>
    save.mutate({ preferences: { ...data.preferences, channels: { ...channels, [event]: { ...channels[event], [ch]: on } } } }, { onError: fail })
  const exportData = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ profile: data.profile, preferences: data.preferences, team: data.team.map(({ name, email, role }) => ({ name, email, role })) }, null, 2)], { type: "application/json" }))
    const a = document.createElement("a")
    a.href = url
    a.download = "axirecode-workspace-export.json"
    a.click()
    URL.revokeObjectURL(url)
    toast.add({ title: "Export ready.", description: "Workspace settings downloaded." })
  }
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="space-y-5">
        <Card className="gap-0 p-6">
          <h3 className="text-lg font-semibold">Appearance</h3>
          <p className="mt-1 mb-4 text-xs text-muted-foreground">Light, dark, or follow your device. Saved on this device.</p>
          <ThemeSwitcher className="self-start" />
          <div className="mt-4 flex flex-wrap items-center gap-3"><InstallAppButton /><DownloadAppButton /></div>
        </Card>
        <Card className="gap-0 p-6"><h3 className="text-lg font-semibold">Notifications & security</h3><PreferencesCard data={data} /></Card>
        <Card className="gap-0 p-6">
          <h3 className="text-lg font-semibold">Notification channels</h3>
          <p className="mt-1 text-xs text-muted-foreground">Choose how you hear about each event.</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[420px] text-left text-xs">
              <thead><tr className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase"><th className="pb-3 font-semibold">Event</th>{["Email", "SMS", "Push"].map((h) => <th key={h} className="pb-3 text-center font-semibold">{h}</th>)}</tr></thead>
              <tbody>
                {notificationEvents.map((ev) => (
                  <tr key={ev} className="border-t border-border">
                    <td className="py-3 font-medium">{ev}</td>
                    {(["email", "sms", "push"] as const).map((ch) => (
                      <td key={ch} className="py-3 text-center"><Switch className="mx-auto" checked={channels[ev]?.[ch] ?? false} disabled={save.isPending} onCheckedChange={(on) => setChannel(ev, ch, on)} aria-label={`${ev} by ${ch}`} /></td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
      <div className="space-y-5">
        <Card className="gap-0 p-6">
          <h3 className="text-lg font-semibold">Regional preferences</h3>
          <dl className="mt-5 space-y-3.5 text-xs">
            {[["Timezone", data.profile.timezone], ["Currency", data.profile.currency], ["Date format", data.profile.dateFormat], ["Language", data.profile.locale]].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4"><dt className="text-muted-foreground">{k}</dt><dd className="font-medium">{v}</dd></div>
            ))}
          </dl>
          <Button variant="secondary" size="sm" className="mt-5 w-fit" onClick={onEditProfile}>Edit in Business profile</Button>
        </Card>
        <Card className="gap-0 p-6">
          <h3 className="text-lg font-semibold">Active sessions</h3>
          <ul className="mt-4 divide-y divide-border text-xs">
            {[["This device · Chrome on macOS", "Austin, TX · Active now", true], ["iPhone · Safari", "Austin, TX · 2 hours ago", false]].map(([n, d, here]) => (
              <li key={String(n)} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"><span><span className="block font-semibold">{n}</span><span className="mt-0.5 block text-[10px] text-muted-foreground">{d}</span></span>{here ? <Badge variant="success" className="h-[22px] text-[10px]">Current</Badge> : <Button variant="secondary" size="sm" onClick={() => toast.add({ title: "Session signed out.", description: "Demo only." })}>Sign out</Button>}</li>
            ))}
          </ul>
        </Card>
        <Card className="gap-0 p-6">
          <h3 className="text-lg font-semibold">Data & privacy</h3>
          <div className="mt-4 space-y-2">
            <label htmlFor="retention" className="block text-[11px] font-semibold">Keep call recordings and transcripts for</label>
            <Dropdown id="retention" className={filledField} value={retention} onChange={(v) => save.mutate({ preferences: { ...data.preferences, retention: v } }, { onSuccess: () => toast.add({ title: "Retention updated." }), onError: fail })} options={opts(retentionOptions)} />
          </div>
          <Button variant="secondary" size="sm" className="mt-5 w-fit" onClick={exportData}>Export workspace data</Button>
        </Card>
      </div>
    </div>
  )
}

export default function SettingsPage() {
  const [timezone, setTimezone] = useBusinessTimezone()
  const [params, setParams] = useSearchParams()
  const tab = params.get("tab") ?? "profile"
  const { data, isLoading, error, refetch } = useSettings()
  const [editing, setEditing] = useState<TeamMember | "new" | null>(null)

  return (
    <>
      <PageHeader title="Business settings" description="Make Axirecode work your way." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <nav aria-label="Settings views" className={pageTabBarClass}>
        {tabs.map((t) => (
          <button key={t.value} type="button" aria-current={tab === t.value ? "page" : undefined} className={pageTabClass(tab === t.value)} onClick={() => setParams(t.value === "profile" ? {} : { tab: t.value }, { replace: true })}>{t.label}</button>
        ))}
      </nav>

      {error ? (
        <ErrorState title="We couldn’t load settings" description="Check your connection and try again." details={error.message} onRetry={() => void refetch()} />
      ) : isLoading || !data ? (
        <Skeleton className="h-[560px]" />
      ) : tab === "profile" ? (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
          <ProfileTab key={JSON.stringify(data.profile)} data={data} />
          <Card className="gap-0 p-6 xl:sticky xl:top-4">
            <h3 className="text-lg font-semibold">Workspace preferences</h3>
            <PreferencesCard data={data} compact />
            <hr className="my-6 border-border" />
            <div className="flex items-center justify-between"><h3 className="text-[17px] font-semibold">Your team</h3><Badge variant="neutral" className="h-[22px] text-[10px]">{data.team.length} people</Badge></div>
            <ul className="mt-4 space-y-3.5">
              {data.team.slice(0, 3).map((m) => (
                <li key={m.id}><p className="text-[13px] font-semibold">{m.name}</p><p className="mt-0.5 text-[11px] text-muted-foreground">{m.role} · {m.role === "Owner" ? "All access" : m.role === "Manager" ? "CRM & scheduling" : "Assigned jobs"}</p></li>
              ))}
            </ul>
            <Button variant="secondary" size="sm" className="mt-4 w-fit" onClick={() => setParams({ tab: "team" })}>Team permissions</Button>
            <hr className="my-6 border-border" />
            <p className="text-sm font-semibold">Growth plan · Demo subscription</p>
            <p className="mt-1.5 text-xs text-muted-foreground">Billing is not active in this workspace.</p>
          </Card>
        </div>
      ) : tab === "team" ? (
        <div className="space-y-5">
          <div className="rounded-2xl bg-inverse px-6 py-6 text-inverse-foreground">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div><h2 className="text-[26px] leading-8 font-semibold">Team permissions</h2><p className="mt-3 text-xs text-inverse-foreground/80">Evergreen Home Services · Sample operational data · No external actions are performed</p></div>
              <Button className="w-[150px]" onClick={() => setEditing("new")}>Edit team</Button>
            </div>
          </div>
          <div className={cn("overflow-x-auto", cardTablePanel)}>
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead className={cardTableHead}><tr>{["Team member", "Role", "CRM / Finance", "Jobs / Settings", "Security"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {data.team.map((m) => (
                  <tr key={m.id} tabIndex={0} onClick={() => setEditing(m)} onKeyDown={(e) => e.key === "Enter" && setEditing(m)} className="cursor-pointer outline-none hover:[&>td]:bg-accent/60">
                    <td><span className="block font-semibold">{m.name}</span><span className="text-[10px] text-muted-foreground">{m.email}</span></td>
                    <td>{m.role}</td><td>{m.crm} / {m.finance}</td><td>{m.jobs} / {m.settings}</td>
                    <td><Badge variant={m.security === "Invite pending" ? "warning" : "success"} className="h-[22px] text-[10px]">{m.security}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-muted-foreground">Select a row to edit access. Demo data · Actions preview the linked workflow without changing external systems.</p>
        </div>
      ) : tab === "billing" ? (
        <div className="space-y-5">
          <div className="rounded-2xl bg-inverse px-6 py-6 text-inverse-foreground">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div><h2 className="text-[26px] leading-8 font-semibold">Subscription & billing</h2><p className="mt-3 text-xs text-inverse-foreground/80">Evergreen Home Services · Sample operational data · No external actions are performed</p></div>
              <Button className="w-[170px]" nativeButton={false} render={<Link to="/integrations?category=payments" />}>Connect integration</Button>
            </div>
          </div>
          <div className={cn("overflow-x-auto", cardTablePanel)}>
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className={cardTableHead}><tr>{["Plan feature", "Growth demo", "Usage", "Renewal", "Status"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {[
                  ["Subscription", "Growth · $497/mo", "750 AI minutes", "Not active", "Demo only", 0],
                  ["AI minutes", "750 included", "528 / 750", "No charge", "Sample usage", 70],
                  ["Team members", "Up to 15", `${data.team.length} / 15`, "Not applicable", "Sample usage", Math.round((data.team.length / 15) * 100)],
                  ["Payment method", "Not configured", "No card stored", "Not applicable", "Not connected", 0],
                ].map(([a, b, c, d, e, pct]) => (
                  <tr key={String(a)}>
                    <td className="font-semibold">{a}</td><td>{b}</td>
                    <td>{c}{Number(pct) > 0 && <span className="mt-1.5 block h-1.5 w-28 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary" style={{ width: `${pct}%` }} /></span>}</td>
                    <td>{d}</td><td className="text-muted-foreground">{e}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-muted-foreground">Demo data · Actions preview the linked workflow without changing external systems.</p>
        </div>
      ) : (
        <SettingsTab data={data} onEditProfile={() => setParams({})} />
      )}
      {editing && data && <MemberDialog key={editing === "new" ? "new" : editing.id} member={editing} open onClose={() => setEditing(null)} />}
    </>
  )
}
