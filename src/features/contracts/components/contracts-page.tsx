import { useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { Dropdown } from "@/components/forms/dropdown"
import { cardTableHead, cardTablePanel } from "@/components/data-table/card-table-styles"
import { pageTabBarClass, pageTabClass } from "@/components/layouts/page-tab-styles"
import { BusinessClock } from "@/components/shared/business-clock"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Icon } from "@/components/shared/icon"
import { PageHeader } from "@/components/shared/page-header"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { useQuotes } from "@/features/quotations/api/get-quotes"
import { quoteTotals } from "@/features/quotations/types"
import { cn } from "@/lib/utils"
import { formatCurrency } from "@/utils/format"
import { useContractAction, useContracts, useCreateContract } from "../api/get-contracts"
import { contractStatusLabels, contractTemplates, type Contract } from "../types"

const tabs = [
  { value: "all", label: "All contracts" },
  { value: "templates", label: "Templates" },
  { value: "signatures", label: "E-signatures" },
  { value: "history", label: "History" },
] as const

const stamp = (iso: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(iso))

function Section({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section className="mt-5">
      <h4 className="text-[15px] font-semibold">
        <span className="mr-3 text-muted-foreground">{n}</span>
        {title}
      </h4>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">{children}</p>
    </section>
  )
}

function ContractPreview({ c }: { c: Contract }) {
  const deposit = Math.round(c.total * (c.depositPercent / 100))
  return (
    <Card className="gap-0 p-6">
      <Badge variant={c.status === "signed" ? "success" : c.status === "draft" ? "neutral" : "warning"} className="h-[25px] w-fit text-[10px]">
        {c.status === "signed" ? "Signed" : c.status === "draft" ? "Draft" : "Awaiting signature"}
      </Badge>
      <h3 className="mt-5 text-[26px] leading-8 font-semibold tracking-tight">SERVICE AGREEMENT</h3>
      <p className="mt-2 text-[13px] text-muted-foreground">
        {c.number} · {c.title}
      </p>
      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 rounded-xl bg-muted p-5 sm:grid-cols-4">
        {[
          ["Contract value", formatCurrency(c.total)],
          [`${c.depositPercent}% deposit`, formatCurrency(deposit)],
          ["Balance on completion", formatCurrency(c.total - deposit)],
          ["Work window", c.start === c.completion ? c.start : `${c.start} – ${c.completion}`],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="text-[9px] font-semibold tracking-wide text-muted-foreground uppercase">{k}</dt>
            <dd className="mt-1.5 text-[13px] font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      <hr className="my-5 border-border" />
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Evergreen Home Services</p>
          <p className="mt-2 text-xs leading-5">
            1200 South Congress Ave
            <br />
            Austin, TX 78704
          </p>
        </div>
        <div>
          <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Prepared for</p>
          <p className="mt-2 text-xs leading-5">
            {c.customerName}
            <br />
            {c.address}
          </p>
        </div>
      </div>
      <Section n="01" title="Scope of work">{c.scope}</Section>
      <Section n="02" title="Pricing & payment schedule">
        Contract total: {formatCurrency(c.total)} · {c.depositPercent}% deposit ({formatCurrency(deposit)}) due at signing, balance of {formatCurrency(c.total - deposit)} on completion.
      </Section>
      <Section n="03" title="Schedule & terms">
        Start: {c.start} · Estimated completion: {c.completion}. Written approval is required for changes to scope or price.
      </Section>
      <hr className="my-5 border-border" />
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Customer signature</p>
          <p className={cn("mt-3 text-base", c.signedName ? "font-[cursive] text-xl italic" : "text-muted-foreground")}>{c.signedName ?? `Awaiting ${c.customerName}`}</p>
        </div>
        <div>
          <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Business authorization</p>
          <p className="mt-3 font-[cursive] text-xl italic">Alex Morgan</p>
        </div>
      </div>
      <p className="mt-5 text-[11px] text-muted-foreground">Prototype document · Not legal advice</p>
    </Card>
  )
}

function NewContractDialog({ open, onOpenChange, template }: { open: boolean; onOpenChange: (o: boolean) => void; template?: string }) {
  const navigate = useNavigate()
  const { data: quotes } = useQuotes()
  const create = useCreateContract()
  const [quoteId, setQuoteId] = useState("")
  const [error, setError] = useState<string | null>(null)
  const options = (quotes?.data ?? []).filter((q) => q.status === "accepted" || q.status === "viewed" || q.status === "sent").map((q) => ({ value: q.id, label: `${q.number} · ${q.customerName} · ${q.project}` }))

  const submit = () => {
    const q = quotes?.data.find((x) => x.id === quoteId)
    if (!q) return setError("Choose the quotation this contract is for.")
    create.mutate(
      { quoteNumber: q.number, title: q.project, customerName: q.customerName, customerEmail: q.customerEmail, address: q.address, total: quoteTotals(q).total, depositPercent: q.depositPercent, scope: q.description },
      {
        onSuccess: (c) => {
          toast.add({ title: `${c.number} created as a draft.` })
          onOpenChange(false)
          setQuoteId("")
          navigate(`/contracts?contract=${c.id}`)
        },
        onError: (e) => setError(e.message),
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="gap-0 rounded-2xl p-8 sm:max-w-[520px]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <DialogTitle className="text-2xl leading-8 font-semibold tracking-tight">Contract draft</DialogTitle>
            <DialogDescription className="mt-1 text-xs text-muted-foreground">{template ? `Using the “${template}” template. ` : ""}Start from a quotation so pricing carries over.</DialogDescription>
          </div>
          <button type="button" aria-label="Close" onClick={() => onOpenChange(false)} className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
            <Icon name="close" size={20} />
          </button>
        </div>
        <div className="mt-7 space-y-2">
          <label htmlFor="contract-quote" className="block text-[11px] font-semibold">
            Quotation
          </label>
          <Dropdown id="contract-quote" value={quoteId} onChange={(v) => { setQuoteId(v); setError(null) }} options={options} placeholder="Choose a quotation" className="h-[42px] border-transparent bg-muted text-xs data-[size=default]:h-[42px]" />
          {options.length === 0 && <p className="text-[11px] text-muted-foreground">No sent or accepted quotations to start from yet.</p>}
          {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
        </div>
        <div className="mt-8 flex justify-end gap-3">
          <Button variant="secondary" className="w-[130px]" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button className="w-[150px]" disabled={create.isPending || options.length === 0} onClick={submit}>{create.isPending ? "Creating…" : "Create draft"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default function ContractsPage() {
  const [timezone, setTimezone] = useBusinessTimezone()
  const [params, setParams] = useSearchParams()
  const tab = params.get("tab") ?? "all"
  const q = params.get("q") ?? ""
  const picked = params.get("contract")
  const [creating, setCreating] = useState<string | null | false>(false)
  const { data, isLoading, error, refetch } = useContracts()
  const act = useContractAction()

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "" || v === "all") next.delete(k)
      else next.set(k, v)
    }
    setParams(next, { replace: true })
  }

  const needle = q.trim().toLowerCase()
  const list = (data ?? []).filter((c) => !needle || c.customerName.toLowerCase().includes(needle) || c.number.toLowerCase().includes(needle) || c.title.toLowerCase().includes(needle))
  const selected = list.find((c) => c.id === picked) ?? list[0]
  const events = (data ?? []).flatMap((c) => c.events.filter((e) => e.done).map((e) => ({ ...e, contract: c }))).sort((a, b) => b.at.localeCompare(a.at))

  const remind = () =>
    act.mutate({ id: selected!.id, action: "remind" }, { onSuccess: () => toast.add({ title: "Reminder sent.", description: "Demo only — no real email is sent." }), onError: (e) => toast.add({ title: "Couldn’t send a reminder", description: e.message }) })
  const send = () => act.mutate({ id: selected!.id, action: "send" }, { onSuccess: () => toast.add({ title: "Contract sent for signature." }), onError: (e) => toast.add({ title: "Couldn’t send", description: e.message }) })

  return (
    <>
      <PageHeader title="Contracts" description="Clear agreements. Confident starts." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <nav aria-label="Contract views" className={pageTabBarClass}>
        {tabs.map((t) => (
          <button key={t.value} type="button" aria-current={tab === t.value ? "page" : undefined} className={pageTabClass(tab === t.value)} onClick={() => set({ tab: t.value })}>
            {t.label}
          </button>
        ))}
      </nav>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <label className="relative block w-full sm:w-[350px]">
          <span className="sr-only">Search contracts</span>
          <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" />
          <input type="search" value={q} onChange={(e) => set({ q: e.target.value })} placeholder="Search contracts" className="h-10 w-full rounded-lg border border-border bg-card pr-3 pl-10 text-xs outline-none placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:ring-1 focus-visible:ring-foreground" />
        </label>
        <Button variant="secondary" className="w-[170px]" onClick={() => set({ tab: "templates" })}>
          Contract templates
        </Button>
        <Button className="ml-auto w-[150px]" onClick={() => setCreating(null)}>
          Contract draft
        </Button>
      </div>

      {error ? (
        <ErrorState title="We couldn’t load contracts" description="Check your connection and try again." details={error.message} onRetry={() => void refetch()} />
      ) : isLoading ? (
        <Skeleton className="h-[560px]" />
      ) : tab === "templates" ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {contractTemplates.map((t) => (
            <Card key={t.id} className="gap-0 p-5">
              <span className="grid size-10 place-items-center rounded-xl bg-accent text-success"><Icon name="document" size={20} /></span>
              <h3 className="mt-4 text-[15px] font-semibold">{t.name}</h3>
              <p className="mt-1.5 text-xs leading-5 text-muted-foreground">{t.description}</p>
              <Badge variant="neutral" className="mt-3 h-[22px] w-fit text-[10px]">{t.bestFor}</Badge>
              <p className="mt-5 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Includes</p>
              <ul className="mt-2 flex-1 space-y-1.5 text-xs">
                {t.sections.map((x) => (
                  <li key={x} className="flex items-center gap-2"><Icon name="check" size={14} className="text-success" />{x}</li>
                ))}
              </ul>
              <p className="mt-5 border-t border-border pt-3 text-[11px] text-muted-foreground">Used {t.uses} times · Updated {t.updated}</p>
              <Button className="mt-4 w-full" onClick={() => setCreating(t.name)}>Use template</Button>
            </Card>
          ))}
        </div>
      ) : tab === "signatures" ? (
        <div className={cn("overflow-x-auto", cardTablePanel)}>
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className={cardTableHead}>
              <tr>{["Contract", "Customer", "Value", "Status"].map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {data?.map((c) => (
                <tr key={c.id} onClick={() => set({ tab: "all", contract: c.id })} className="cursor-pointer hover:[&>td]:bg-accent/60">
                  <td className="font-semibold">{c.number}<span className="block text-[10px] font-normal text-muted-foreground">{c.title}</span></td>
                  <td>{c.customerName}</td>
                  <td className="tabular-nums">{formatCurrency(c.total)}</td>
                  <td><Badge variant={c.status === "signed" ? "success" : "warning"} className="h-[22px] text-[10px]">{contractStatusLabels[c.status]}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : tab === "history" ? (
        <div className={cn("overflow-x-auto", cardTablePanel)}>
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className={cardTableHead}>
              <tr>
                {["Event", "Contract", "Customer", "When"].map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {events.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center text-muted-foreground">No activity yet.</td>
                </tr>
              )}
              {events.map((e) => (
                <tr key={`${e.contract.id}-${e.id}`} onClick={() => set({ tab: "all", contract: e.contract.id })} className="cursor-pointer hover:[&>td]:bg-accent/60">
                  <td>
                    <span className="flex items-center gap-3">
                      <span className={cn("grid size-7 shrink-0 place-items-center rounded-full", e.title === "Signed" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                        <Icon name="check" size={14} />
                      </span>
                      <span>
                        <span className="block font-semibold">{e.title}</span>
                        <span className="mt-0.5 block text-[10px] text-muted-foreground">{e.detail}</span>
                      </span>
                    </span>
                  </td>
                  <td className="font-medium">{e.contract.number}<span className="block text-[10px] font-normal text-muted-foreground">{e.contract.title}</span></td>
                  <td>{e.contract.customerName}</td>
                  <td className="whitespace-nowrap text-muted-foreground">{stamp(e.at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : !selected ? (
        <EmptyState title="No contracts match" description="Try a different search, or start a draft." />
      ) : (
        <>
          {list.length > 1 && (
            <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Choose a contract">
              {list.map((c) => (
                <button key={c.id} type="button" aria-pressed={c.id === selected.id} onClick={() => set({ contract: c.id })} className={cn("h-9 cursor-pointer rounded-lg border px-3.5 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring", c.id === selected.id ? "border-primary bg-accent" : "border-border bg-card hover:bg-muted")}>
                  {c.number} · {c.customerName}
                </button>
              ))}
            </div>
          )}
          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.83fr)_minmax(0,1fr)]">
            <ContractPreview c={selected} />
            <Card className="gap-0 p-6">
              <h3 className="text-xl font-semibold">A clear path to signed</h3>
              <p className="mt-5 text-[13px] font-semibold">Contract status</p>
              <Badge variant={selected.status === "signed" ? "success" : "warning"} className="mt-3 h-[25px] w-fit text-[10px]">
                {contractStatusLabels[selected.status]}
              </Badge>
              <div className="mt-5 flex flex-wrap gap-3">
                {selected.status === "draft" ? (
                  <Button className="w-[150px]" disabled={act.isPending} onClick={send}>Send for signature</Button>
                ) : (
                  <Button className="w-[150px]" disabled={selected.status === "signed"} nativeButton={false} render={<Link to={`/contracts/${selected.id}/sign`} />}>
                    {selected.status === "signed" ? "Signed" : "Sign contract"}
                  </Button>
                )}
                <Button variant="secondary" className="w-[150px]" disabled={selected.status === "signed" || selected.status === "draft" || act.isPending} onClick={remind}>
                  Send reminder
                </Button>
              </div>
              <hr className="my-5 border-border" />
              <h4 className="text-[15px] font-semibold">Audit history</h4>
              <ol className="mt-4 space-y-4">
                {selected.events.map((e) => (
                  <li key={e.id} className="flex gap-3">
                    <Icon name={e.done ? "check" : "clock"} size={18} className="mt-0.5 shrink-0 text-muted-foreground" />
                    <div>
                      <p className="text-[13px] font-semibold">{e.title}</p>
                      <p className="mt-1 text-[11px] text-muted-foreground">{e.done ? `${e.detail} · ${stamp(e.at)}` : e.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <hr className="my-5 border-border" />
              <h4 className="text-[15px] font-semibold">Contract details</h4>
              <dl className="mt-4 space-y-3 text-xs">
                {[
                  ["Customer", selected.customerName],
                  ["Email", selected.customerEmail],
                  ["Quotation", selected.quoteNumber ?? "—"],
                  ["Created", stamp(selected.events[0]?.at ?? new Date().toISOString())],
                  ["Signed by", selected.signedName ?? "Not yet signed"],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4"><dt className="text-muted-foreground">{k}</dt><dd className="text-right font-medium">{v}</dd></div>
                ))}
              </dl>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" nativeButton={false} render={<Link to="/jobs" />}>Open job</Button>
                <Button variant="secondary" size="sm" nativeButton={false} render={<Link to="/invoices" />}>Open invoice</Button>
              </div>
              <hr className="my-5 border-border" />
              <h4 className="text-[13px] font-semibold">Secure by design</h4>
              <p className="mt-2 text-[11px] leading-4 text-muted-foreground">Signing here is a prototype simulation. No legally binding signature is collected.</p>
            </Card>
          </div>
        </>
      )}
      <NewContractDialog open={creating !== false} onOpenChange={(o) => !o && setCreating(false)} template={typeof creating === "string" ? creating : undefined} />
    </>
  )
}
