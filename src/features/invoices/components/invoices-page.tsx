import { useMemo, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { cardTableHead, cardTablePanel } from "@/components/data-table/card-table-styles"
import { Dropdown } from "@/components/forms/dropdown"
import { pageTabBarClass, pageTabClass } from "@/components/layouts/page-tab-styles"
import { BusinessClock } from "@/components/shared/business-clock"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Icon } from "@/components/shared/icon"
import { PageHeader } from "@/components/shared/page-header"
import { todayIn } from "@/features/calendar/dates"
import { useQuotes } from "@/features/quotations/api/get-quotes"
import { quoteTotals } from "@/features/quotations/types"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { cn } from "@/lib/utils"
import { formatCurrency } from "@/utils/format"
import { useCreateInvoice, useInvoices, useRefundPayment } from "../api/get-invoices"
import { invoiceStatus, invoiceStatusLabels, summarize, type Invoice, type InvoiceStatus, type Payment } from "../types"
import { MilestoneSummary } from "./milestone-summary"
import { MilestonesDialog } from "./milestones-dialog"

const tabs = [
  { value: "invoices", label: "Invoices" },
  { value: "payments", label: "Payments" },
  { value: "history", label: "Payment history" },
  { value: "refunds", label: "Refunds" },
] as const
const ranges = [
  { value: "all", label: "All time" },
  { value: "7", label: "Last 7 days" },
  { value: "30", label: "Last 30 days" },
]
const tone: Record<InvoiceStatus, "success" | "warning" | "neutral" | "destructive"> = { paid: "success", partial: "warning", unpaid: "neutral", overdue: "destructive" }
const shortDate = (ymd: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(new Date(`${ymd}T12:00:00`))
const stamp = (iso: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(iso))

function Stat({ label, value, detail, loading, warn }: { label: string; value: string; detail: string; loading: boolean; warn?: boolean }) {
  return (
    <Card className="gap-0 p-5">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      {loading ? <Skeleton className="mt-3 h-9 w-24" /> : <p className="mt-2 text-[29px] leading-9 font-semibold tracking-tight">{value}</p>}
      <p className={cn("mt-2 text-[11px] font-medium", warn ? "text-destructive" : "text-success")}>{detail}</p>
    </Card>
  )
}

function NewInvoiceDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const navigate = useNavigate()
  const { data: quotes } = useQuotes()
  const { data: invoices } = useInvoices()
  const create = useCreateInvoice()
  const [quoteId, setQuoteId] = useState("")
  const [error, setError] = useState<string | null>(null)
  const billed = new Set((invoices ?? []).map((i) => i.quoteNumber))
  const options = (quotes?.data ?? []).filter((q) => q.status === "accepted" && !billed.has(q.number)).map((q) => ({ value: q.id, label: `${q.number} · ${q.customerName} · ${q.project}` }))

  const submit = () => {
    const q = quotes?.data.find((x) => x.id === quoteId)
    if (!q) return setError("Choose the accepted quotation to invoice.")
    const due = new Date()
    due.setDate(due.getDate() + 14)
    create.mutate(
      {
        customerId: q.customerId, customerName: q.customerName, project: q.project, address: q.address, quoteNumber: q.number, total: quoteTotals(q).total, depositPercent: q.depositPercent,
        lines: q.lines.map((l) => ({ id: l.id, description: l.description, amount: l.amount })), dueDate: todayIn(Intl.DateTimeFormat().resolvedOptions().timeZone) && `${due.getFullYear()}-${String(due.getMonth() + 1).padStart(2, "0")}-${String(due.getDate()).padStart(2, "0")}`,
      },
      {
        onSuccess: (i) => { toast.add({ title: `${i.number} created.` }); onOpenChange(false); setQuoteId(""); navigate(`/invoices/${i.id}`) },
        onError: (e) => setError(e.message),
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="gap-0 rounded-2xl p-8 sm:max-w-[520px]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <DialogTitle className="text-2xl leading-8 font-semibold tracking-tight">Invoice builder</DialogTitle>
            <DialogDescription className="mt-1 text-xs text-muted-foreground">Invoice an accepted quotation. Pricing and the deposit split carry over.</DialogDescription>
          </div>
          <button type="button" aria-label="Close" onClick={() => onOpenChange(false)} className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
            <Icon name="close" size={20} />
          </button>
        </div>
        <div className="mt-7 space-y-2">
          <label htmlFor="inv-quote" className="block text-[11px] font-semibold">Accepted quotation</label>
          <Dropdown id="inv-quote" value={quoteId} onChange={(v) => { setQuoteId(v); setError(null) }} options={options} placeholder={options.length ? "Choose a quotation" : "Nothing left to invoice"} className="h-[42px] border-transparent bg-muted text-xs data-[size=default]:h-[42px]" />
          {options.length === 0 && <p className="text-[11px] text-muted-foreground">Every accepted quotation already has an invoice. Accept a quotation first.</p>}
          {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
        </div>
        <div className="mt-8 flex justify-end gap-3">
          <Button variant="secondary" className="w-[130px]" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button className="w-[150px]" disabled={create.isPending || options.length === 0} onClick={submit}>{create.isPending ? "Creating…" : "Create invoice"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function RefundDialog({ open, onOpenChange, invoices }: { open: boolean; onOpenChange: (o: boolean) => void; invoices: Invoice[] }) {
  const refund = useRefundPayment()
  const [paymentId, setPaymentId] = useState("")
  const [reason, setReason] = useState("")
  const [error, setError] = useState<string | null>(null)
  const refundable = invoices.flatMap((i) => i.payments.filter((p) => p.kind !== "refund" && !i.payments.some((r) => r.refundOf === p.id)).map((p) => ({ p, i })))
  const options = refundable.map(({ p, i }) => ({ value: p.id, label: `${i.number} · ${i.customerName} · ${p.kind === "deposit" ? "Deposit" : "Balance"} ${formatCurrency(p.amount)}` }))

  const submit = () => {
    const hit = refundable.find((x) => x.p.id === paymentId)
    if (!hit) return setError("Choose the payment to refund.")
    if (reason.trim().length < 3) return setError("Add a short reason for the refund.")
    refund.mutate(
      { invoiceId: hit.i.id, paymentId, reason },
      {
        onSuccess: () => { toast.add({ title: `${formatCurrency(hit.p.amount)} refunded to ${hit.i.customerName}.`, description: "Demo only — no money moves." }); setPaymentId(""); setReason(""); setError(null); onOpenChange(false) },
        onError: (e) => setError(e.message),
      },
    )
  }
  const reset = (o: boolean) => { if (!o) { setError(null) } onOpenChange(o) }

  return (
    <Dialog open={open} onOpenChange={reset}>
      <DialogContent showCloseButton={false} className="gap-0 rounded-2xl p-8 sm:max-w-[520px]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <DialogTitle className="text-2xl leading-8 font-semibold tracking-tight">Record refund</DialogTitle>
            <DialogDescription className="mt-1 text-xs text-muted-foreground">Refunds the full payment. The milestone becomes unpaid again.</DialogDescription>
          </div>
          <button type="button" aria-label="Close" onClick={() => reset(false)} className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"><Icon name="close" size={20} /></button>
        </div>
        <div className="mt-7 space-y-5">
          <div className="space-y-2">
            <label htmlFor="refund-payment" className="block text-[11px] font-semibold">Payment</label>
            <Dropdown id="refund-payment" value={paymentId} onChange={(v) => { setPaymentId(v); setError(null) }} options={options} placeholder={options.length ? "Choose a payment" : "No payments to refund"} className="h-[42px] border-transparent bg-muted text-xs data-[size=default]:h-[42px]" />
          </div>
          <div className="space-y-2">
            <label htmlFor="refund-reason" className="block text-[11px] font-semibold">Reason</label>
            <input id="refund-reason" value={reason} onChange={(e) => { setReason(e.target.value); setError(null) }} placeholder="e.g. Job cancelled by customer" className="h-[42px] w-full rounded-lg border border-transparent bg-muted px-3 text-xs outline-none focus-visible:border-foreground focus-visible:ring-1 focus-visible:ring-foreground" />
          </div>
          {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
        </div>
        <div className="mt-8 flex justify-end gap-3">
          <Button variant="secondary" className="w-[130px]" onClick={() => reset(false)}>Cancel</Button>
          <Button className="w-[150px]" disabled={refund.isPending || options.length === 0} onClick={submit}>{refund.isPending ? "Refunding…" : "Record refund"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default function InvoicesPage() {
  const [timezone, setTimezone] = useBusinessTimezone()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const tab = params.get("tab") ?? "invoices"
  const q = params.get("q") ?? ""
  const range = params.get("range") ?? "all"
  const picked = params.get("invoice")
  const today = todayIn(timezone)
  const [now] = useState(() => Date.now())
  const [creating, setCreating] = useState(false)
  const [recordingRefund, setRecordingRefund] = useState(false)
  const [milestoneFor, setMilestoneFor] = useState<string | null>(null)
  const [refunding, setRefunding] = useState<Payment | null>(null)
  const { data, isLoading, error, refetch } = useInvoices()
  const refund = useRefundPayment()

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "" || v === "all") next.delete(k)
      else next.set(k, v)
    }
    setParams(next, { replace: true })
  }

  const s = useMemo(() => summarize(data ?? [], today), [data, today])
  const needle = q.trim().toLowerCase()
  const cutoff = range === "all" ? 0 : now - Number(range) * 86_400_000
  const rows = (data ?? []).filter((i) => (!needle || i.number.toLowerCase().includes(needle) || i.customerName.toLowerCase().includes(needle)) && new Date(i.issuedAt).getTime() >= cutoff - 30 * 86_400_000)
  const selected = rows.find((i) => i.id === picked) ?? rows[0]
  const allPayments = (data ?? []).flatMap((i) => i.payments.map((p) => ({ p, i }))).filter(({ i }) => !needle || i.number.toLowerCase().includes(needle) || i.customerName.toLowerCase().includes(needle)).sort((a, b) => b.p.at.localeCompare(a.p.at))
  const milestoneInvoice = data?.find((i) => i.id === milestoneFor)

  const doRefund = () => {
    if (!refunding) return
    refund.mutate({ invoiceId: refunding.invoiceId, paymentId: refunding.id }, { onSuccess: () => toast.add({ title: "Refund recorded.", description: "Demo only — no money moves." }), onError: (e) => toast.add({ title: "Couldn’t refund", description: e.message }) })
  }

  return (
    <>
      <PageHeader title="Invoices & payments" description="Keep your cash flow moving." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <nav aria-label="Invoice views" className={pageTabBarClass}>
        {tabs.map((t) => (
          <button key={t.value} type="button" aria-current={tab === t.value ? "page" : undefined} className={pageTabClass(tab === t.value)} onClick={() => set({ tab: t.value === "invoices" ? null : t.value })}>
            {t.label}
          </button>
        ))}
      </nav>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <label className="relative block w-full sm:w-[350px]">
          <span className="sr-only">Search invoice or customer</span>
          <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" />
          <input type="search" value={q} onChange={(e) => set({ q: e.target.value })} placeholder="Search invoice or customer" className="h-10 w-full rounded-lg border border-border bg-card pr-3 pl-10 text-xs outline-none placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:ring-1 focus-visible:ring-foreground" />
        </label>
        <div className="w-[160px]">
          <Dropdown aria-label="Date range" value={range} onChange={(v) => set({ range: v })} options={ranges} />
        </div>
        <div className="ml-auto flex gap-3">
          {tab === "refunds" && <Button variant="secondary" className="w-[150px]" onClick={() => setRecordingRefund(true)}>Record refund</Button>}
          <Button className="w-[150px]" onClick={() => setCreating(true)}>Invoice builder</Button>
        </div>
      </div>

      {error ? (
        <ErrorState title="We couldn’t load invoices" description="Check your connection and try again." details={error.message} onRetry={() => void refetch()} />
      ) : (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat loading={isLoading} label="Revenue collected" value={formatCurrency(s.collected)} detail="↑ 18.6% vs. last month" />
            <Stat loading={isLoading} label="Outstanding balance" value={formatCurrency(s.outstanding)} detail={`${s.openCount} unpaid invoices`} />
            <Stat loading={isLoading} warn={s.overdueCount > 0} label="Overdue invoices" value={formatCurrency(s.overdueValue)} detail={s.overdueCount ? `${s.overdueCount} ${s.overdueCount === 1 ? "customer" : "customers"} overdue` : "Nothing overdue"} />
            <Stat loading={isLoading} label="Partial payments" value={formatCurrency(s.partialValue)} detail={s.partialFirst ? `${s.partialFirst} · Deposit received` : "No partial payments"} />
          </div>

          {isLoading ? (
            <Skeleton className="h-96" />
          ) : tab === "invoices" ? (
            rows.length === 0 ? (
              <EmptyState title="No invoices match" description="Try a different search or date range." />
            ) : (
              <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
                <Card className="gap-0 p-5">
                  <h3 className="text-[17px] font-semibold">Recent invoices</h3>
                  <div className="mt-4 overflow-x-auto">
                    <div className="min-w-[560px]">
                      <div className="grid grid-cols-[minmax(0,1.5fr)_90px_90px_100px] gap-3 px-3 pb-2 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                        <span>Invoice / Customer</span><span>Amount</span><span>Due date</span><span>Status</span>
                      </div>
                      <ul>
                        {rows.map((i) => {
                          const st = invoiceStatus(i, today)
                          return (
                            <li key={i.id}>
                              <button type="button" aria-pressed={selected?.id === i.id} onClick={() => set({ invoice: i.id })} onDoubleClick={() => navigate(`/invoices/${i.id}`)} className={cn("grid w-full cursor-pointer grid-cols-[minmax(0,1.5fr)_90px_90px_100px] items-center gap-3 rounded-lg border-t border-border px-3 py-3.5 text-left outline-none first:border-t-0 hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring", selected?.id === i.id && "bg-accent/60")}>
                                <span><span className="block text-xs font-semibold">{i.number}</span><span className="mt-0.5 block text-[10px] text-muted-foreground">{i.customerName}</span></span>
                                <span className="text-xs font-semibold tabular-nums">{formatCurrency(i.total)}</span>
                                <span className="text-xs">{shortDate(i.dueDate)}</span>
                                <Badge variant={tone[st]} className="h-[25px] w-fit text-[10px]">{invoiceStatusLabels[st]}</Badge>
                              </button>
                            </li>
                          )
                        })}
                      </ul>
                    </div>
                  </div>
                </Card>

                {selected && (
                  <Card className="gap-0 p-5">
                    <h3 className="text-lg font-semibold">Payment milestones</h3>
                    <p className="mt-1.5 text-xs text-muted-foreground">{selected.customerName} · {selected.number}</p>
                    <p className="mt-5 text-[32px] leading-10 font-semibold tracking-tight">{formatCurrency(selected.total)}</p>
                    <p className="mt-1 text-xs text-muted-foreground">Contract total</p>
                    <hr className="my-5 border-border" />
                    <MilestoneSummary invoice={selected} />
                    <div className="mt-5 flex flex-wrap gap-3">
                      <Button variant="secondary" className="w-[150px]" onClick={() => setMilestoneFor(selected.id)}>Milestones</Button>
                      <Button className="w-[150px]" nativeButton={false} render={<Link to={`/invoices/${selected.id}`} />}>Open invoice</Button>
                    </div>
                    <p className="mt-5 text-[11px] leading-4 text-muted-foreground">Stripe is not connected.<br />Payment actions are simulated.</p>
                  </Card>
                )}
              </div>
            )
          ) : tab === "payments" || tab === "refunds" ? (
            (() => {
              const list = allPayments.filter(({ p }) => (tab === "refunds" ? p.kind === "refund" : p.kind !== "refund"))
              if (list.length === 0)
                return (
                  <div className="flex flex-col items-center">
                    <EmptyState title={tab === "refunds" ? "No refunds yet" : "No payments yet"} description={tab === "refunds" ? "Refunds you record will appear here." : "Payments appear here as customers pay."} />
                    {tab === "refunds" && <Button className="-mt-6 w-[170px]" onClick={() => setRecordingRefund(true)}>Record refund</Button>}
                  </div>
                )
              return (
                <div className={cn("overflow-x-auto", cardTablePanel)}>
                  <table className="w-full min-w-[680px] text-left text-xs">
                    <thead className={cardTableHead}>
                      <tr>{(tab === "refunds" ? ["Invoice", "Customer", "Reason", "Amount", "Date", ""] : ["Invoice", "Customer", "Type", "Amount", "Date", ""]).map((h) => <th key={h}>{h}</th>)}</tr>
                    </thead>
                    <tbody>
                      {list.map(({ p, i }) => {
                        const refunded = i.payments.some((r) => r.refundOf === p.id)
                        return (
                          <tr key={p.id} onClick={() => navigate(`/invoices/${i.id}`)} className="cursor-pointer hover:[&>td]:bg-accent/60">
                            <td className="font-semibold">{i.number}</td>
                            <td>{i.customerName}</td>
                            <td className={tab === "refunds" ? "" : "capitalize"}>{tab === "refunds" ? p.note : p.kind}</td>
                            <td className={cn("font-semibold tabular-nums", p.amount < 0 && "text-destructive")}>{formatCurrency(p.amount)}</td>
                            <td className="whitespace-nowrap text-muted-foreground">{stamp(p.at)}</td>
                            <td className="text-right">
                              {p.kind !== "refund" && (refunded ? <span className="text-[10px] text-muted-foreground">Refunded</span> : <Button variant="secondary" size="sm" onClick={(e) => { e.stopPropagation(); setRefunding(p) }}>Refund</Button>)}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )
            })()
          ) : (
            <Card className="gap-0 p-6">
              <h3 className="text-lg font-semibold">Payment history</h3>
              <ol className="mt-5 divide-y divide-border">
                {allPayments.length === 0 && <li className="py-4 text-xs text-muted-foreground">No activity yet.</li>}
                {allPayments.map(({ p, i }) => (
                  <li key={p.id} className="flex items-center justify-between gap-4 py-3.5 text-xs">
                    <span className="flex items-center gap-3">
                      <span className={cn("grid size-7 place-items-center rounded-full", p.kind === "refund" ? "bg-destructive-muted text-destructive" : "bg-primary text-primary-foreground")}><Icon name="check" size={14} /></span>
                      <span><span className="font-semibold">{p.kind === "refund" ? "Refund" : p.kind === "deposit" ? "Deposit received" : "Balance received"}</span> · {i.number} · {i.customerName}</span>
                    </span>
                    <span className="flex items-center gap-4"><span className="font-semibold tabular-nums">{formatCurrency(p.amount)}</span><span className="whitespace-nowrap text-muted-foreground">{stamp(p.at)}</span></span>
                  </li>
                ))}
              </ol>
            </Card>
          )}
        </div>
      )}

      <NewInvoiceDialog open={creating} onOpenChange={setCreating} />
      <RefundDialog open={recordingRefund} onOpenChange={setRecordingRefund} invoices={data ?? []} />
      {milestoneInvoice && <MilestonesDialog invoice={milestoneInvoice} open onOpenChange={(o) => !o && setMilestoneFor(null)} />}
      <ConfirmDialog open={refunding !== null} onOpenChange={(o) => !o && setRefunding(null)} title="Refund this payment?" description="This records a refund in the demo. No money moves and the milestone becomes unpaid again." confirmLabel="Refund payment" onConfirm={doRefund} />
    </>
  )
}
