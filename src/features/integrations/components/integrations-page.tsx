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
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { useIntegrations, useRequestIntegration, useSetConnection } from "../api/get-integrations"
import { categoryTabs, type Integration } from "../types"

function ConnectDialog({ item, onClose }: { item: Integration | null; onClose: () => void }) {
  const set = useSetConnection()
  const [account, setAccount] = useState("")
  const [error, setError] = useState<string | null>(null)
  const connect = () => {
    if (!item) return
    set.mutate({ id: item.id, connect: true, account }, { onSuccess: () => { toast.add({ title: `${item.name} connected.`, description: "Simulated — no real account is linked." }); setAccount(""); setError(null); onClose() }, onError: (e) => setError(e.message) })
  }
  return (
    <Dialog open={item !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent showCloseButton={false} className="gap-0 rounded-2xl p-8 sm:max-w-[480px]">
        {item && (
          <>
            <div className="flex items-start justify-between gap-4">
              <div>
                <DialogTitle className="text-2xl leading-8 font-semibold tracking-tight">Connect {item.name}</DialogTitle>
                <DialogDescription className="mt-1 text-xs text-muted-foreground">{item.description}</DialogDescription>
              </div>
              <button type="button" aria-label="Close" onClick={onClose} className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"><Icon name="close" size={20} /></button>
            </div>
            <div className="mt-6 space-y-2">
              <label htmlFor="int-account" className="block text-[11px] font-semibold">Account</label>
              <Input id="int-account" className={filledField} placeholder="you@example.com" value={account} onChange={(e) => { setAccount(e.target.value); setError(null) }} />
              {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
              <p className="text-[11px] text-muted-foreground">Demo only — nothing leaves this workspace and no credentials are collected.</p>
            </div>
            <div className="mt-7 flex justify-end gap-3">
              <Button variant="secondary" className="w-[120px]" onClick={onClose}>Cancel</Button>
              <Button className="w-[150px]" disabled={set.isPending} onClick={connect}>{set.isPending ? "Connecting…" : "Authorize (demo)"}</Button>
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

export default function IntegrationsPage() {
  const [timezone, setTimezone] = useBusinessTimezone()
  const [params, setParams] = useSearchParams()
  const category = params.get("category") ?? "all"
  const { data, isLoading, error, refetch } = useIntegrations()
  const disconnect = useSetConnection()
  const [connecting, setConnecting] = useState<Integration | null>(null)
  const [requesting, setRequesting] = useState(false)
  const list = (data ?? []).filter((x) => category === "all" || x.category === category)
  const connectedCount = data?.filter((x) => x.connected).length ?? 0

  return (
    <>
      <PageHeader title="Integrations" description="Your tools, working better together." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <nav aria-label="Integration categories" className={pageTabBarClass}>
        {categoryTabs.map((t) => (
          <button key={t.value} type="button" aria-current={category === t.value ? "page" : undefined} className={pageTabClass(category === t.value)} onClick={() => setParams(t.value === "all" ? {} : { category: t.value }, { replace: true })}>{t.label}</button>
        ))}
      </nav>

      <Card className="mb-5 flex-row items-center gap-4 p-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-success"><Icon name="link" size={20} /></span>
        <div>
          <p className="text-[13px] font-semibold">Your integrations start here.</p>
          <p className="mt-1 text-xs text-muted-foreground">{connectedCount === 0 ? "No services are connected in this demo. Connections are simulated and never share real data." : `${connectedCount} of ${data?.length} simulated connections active. Nothing leaves this workspace.`}</p>
        </div>
      </Card>

      {error ? (
        <ErrorState title="We couldn’t load integrations" description="Check your connection and try again." details={error.message} onRetry={() => void refetch()} />
      ) : isLoading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((n) => <Skeleton key={n} className="h-40" />)}</div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {list.map((x) => (
            <Card key={x.id} className="gap-0 p-5">
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted"><Icon name={x.icon} size={20} /></span>
                <h3 className="text-[15px] font-semibold">{x.name}</h3>
              </div>
              <p className="mt-4 text-xs leading-5 text-muted-foreground">{x.description}</p>
              {x.connected && <p className="mt-2 text-[11px] text-muted-foreground">{x.account}</p>}
              <div className="mt-auto flex items-center justify-between pt-5">
                <Badge variant={x.connected ? "success" : "neutral"} className="h-[25px] text-[10px]">{x.connected ? "● Connected" : "Not connected"}</Badge>
                {x.connected ? (
                  <Button variant="secondary" size="sm" disabled={disconnect.isPending} onClick={() => disconnect.mutate({ id: x.id, connect: false, account: "" }, { onSuccess: () => toast.add({ title: `${x.name} disconnected.` }) })}>Disconnect</Button>
                ) : (
                  <Button size="sm" onClick={() => setConnecting(x)}>Connect</Button>
                )}
              </div>
            </Card>
          ))}
          {category === "all" && (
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
