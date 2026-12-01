import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { BusinessClock } from "@/components/shared/business-clock"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { todayIn } from "@/features/calendar/dates"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { ApiError } from "@/services/api/client"
import { formatCurrency } from "@/utils/format"
import { useInvoice, usePayMilestone } from "../api/get-invoices"
import { balanceOf, invoiceStatus, milestones, paidTotal } from "../types"
import { MilestoneSummary } from "./milestone-summary"
import { MilestonesDialog } from "./milestones-dialog"

export default function InvoiceDetailPage() {
  const { invoiceId } = useParams()
  const navigate = useNavigate()
  const [timezone, setTimezone] = useBusinessTimezone()
  const { data: inv, isLoading, error, refetch } = useInvoice(invoiceId)
  const pay = usePayMilestone()
  const [editing, setEditing] = useState(false)
  const notFound = error instanceof ApiError && error.status === 404
  const day = (ymd: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(`${ymd}T12:00:00`))
  const when = (iso: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(iso))

  const next = inv && milestones(inv).find((m) => !m.payment)
  const received = inv && milestones(inv).filter((m) => m.payment).at(-1)
  const status = inv && invoiceStatus(inv, todayIn(timezone))
  const badge = !inv ? "" : status === "paid" ? "✓ PAID IN FULL" : received?.kind === "deposit" ? "✓ DEPOSIT PAID" : status === "overdue" ? "OVERDUE" : "DEPOSIT REQUEST"

  const confirm = () =>
    next &&
    pay.mutate(
      { id: inv!.id, kind: next.kind },
      { onSuccess: () => toast.add({ title: `${next.label === "Deposit" ? "Deposit" : "Balance"} payment confirmed.`, description: "Demo only — no card is charged." }), onError: (e) => toast.add({ title: "Couldn’t record the payment", description: e.message }) },
    )

  return (
    <>
      <PageHeader title="Invoices & payments" description="Keep your cash flow moving." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <div className="mb-4">
        <Button variant="secondary" className="w-[170px]" nativeButton={false} render={<Link to="/invoices" />}>
          ← Invoices & payments
        </Button>
      </div>
      {error ? (
        <ErrorState title={notFound ? "We couldn’t find that invoice" : "We couldn’t load this invoice"} description={notFound ? "It may have been removed, or the link is wrong." : "Check your connection and try again."} details={error.message} onRetry={notFound ? () => navigate("/invoices") : () => void refetch()} />
      ) : isLoading || !inv ? (
        <div className="grid gap-5 xl:grid-cols-[1.83fr_1fr]"><Skeleton className="h-[560px]" /><Skeleton className="h-[560px]" /></div>
      ) : (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.83fr)_minmax(0,1fr)]">
          <Card className="gap-0 p-5">
            <Badge variant={status === "overdue" ? "destructive" : badge.startsWith("✓") ? "success" : "warning"} className="h-[25px] w-fit text-[10px]">{badge}</Badge>
            <h2 className="mt-5 text-[28px] leading-9 font-semibold tracking-tight">INVOICE {inv.number}</h2>
            <p className="mt-2 text-[13px] text-muted-foreground">Evergreen Home Services → {inv.customerName}</p>
            <p className="mt-1.5 text-xs text-muted-foreground">{inv.project} · {inv.address}</p>
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5 rounded-xl bg-muted p-5 sm:grid-cols-4">
              {[
                ["Issued", day(inv.issuedAt.slice(0, 10))],
                ["Balance due by", day(inv.dueDate)],
                ["Quotation", inv.quoteNumber ?? "—"],
                ["Terms", inv.depositPercent >= 100 ? "Due in full" : `${inv.depositPercent}% deposit`],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[9px] font-semibold tracking-wide text-muted-foreground uppercase">{k}</dt>
                  <dd className="mt-1.5 text-xs font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Line items</p>
            <ul className="mt-3 divide-y divide-border text-xs [&>li]:py-3">
              {inv.lines.map((l) => (
                <li key={l.id} className="flex justify-between gap-4 first:pt-0"><span>{l.description}</span><span className="tabular-nums">{formatCurrency(l.amount)}</span></li>
              ))}
            </ul>
            <hr className="my-4 border-border" />
            <p className="flex items-baseline justify-between"><span className="text-[15px] font-semibold">Contract total</span><span className="text-[30px] leading-9 font-semibold tabular-nums">{formatCurrency(inv.total)}</span></p>
            <div className="mt-5 grid items-start gap-5 lg:grid-cols-2">
              <MilestoneSummary invoice={inv} />
              <div>
                <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Payment activity</p>
                {inv.payments.length === 0 ? (
                  <p className="mt-3 text-xs text-muted-foreground">No payments recorded yet.</p>
                ) : (
                  <ol className="mt-3 space-y-4">
                    {[...inv.payments].sort((a, b) => b.at.localeCompare(a.at)).map((p) => (
                      <li key={p.id} className="flex items-start justify-between gap-3 text-xs">
                        <span>
                          <span className="block font-semibold">{p.kind === "refund" ? "Refund" : p.kind === "deposit" ? "Deposit received" : "Balance received"}</span>
                          <span className="mt-0.5 block text-[10px] text-muted-foreground">{p.note} · {when(p.at)}</span>
                        </span>
                        <span className={p.amount < 0 ? "font-semibold text-destructive tabular-nums" : "font-semibold tabular-nums"}>{formatCurrency(p.amount)}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>
            <Button variant="secondary" className="mt-5 w-[150px]" onClick={() => setEditing(true)}>Milestones</Button>
          </Card>

          <Card className="gap-0 p-6">
            {next ? (
              <>
                <h2 className="text-[26px] leading-8 font-semibold tracking-tight">{next.kind === "deposit" ? "Secure the start." : "Finish strong."}</h2>
                <p className="mt-5 text-[13px] font-semibold">{next.kind === "deposit" ? "Deposit due" : "Balance due"}</p>
                <p className="mt-2 text-[44px] leading-[52px] font-semibold tracking-tight">{formatCurrency(next.amount)}</p>
                <p className="mt-3 text-xs text-muted-foreground">{next.percent}% of contract total</p>
                <p className="mt-6 text-xs leading-6 text-muted-foreground">Customer: {inv.customerName}<br />Payment provider: Not connected<br />Method: Demo payment</p>
                <Button className="mt-6 w-[170px]" disabled={pay.isPending || (next.kind === "balance" && milestones(inv).some((m) => m.kind === "deposit" && !m.payment))} onClick={confirm}>
                  {pay.isPending ? "Confirming…" : "Confirm payment"}
                </Button>
              </>
            ) : (
              <>
                <h2 className="text-[26px] leading-8 font-semibold tracking-tight">{status === "paid" ? "Paid in full." : "Payment confirmed."}</h2>
                <p className="mt-5 text-[13px] font-semibold">{received?.kind === "balance" ? "Balance received" : "Deposit received"}</p>
                <p className="mt-2 text-[44px] leading-[52px] font-semibold tracking-tight">{formatCurrency(received?.amount ?? 0)}</p>
                <p className="mt-3 text-xs text-muted-foreground">{received?.percent}% of contract total</p>
                <p className="mt-6 text-xs leading-6 text-muted-foreground">Customer: {inv.customerName}<br />Payment provider: Not connected</p>
                <Button className="mt-6 w-[170px]" nativeButton={false} render={<Link to="/jobs" />}>Open job detail</Button>
              </>
            )}
            <div className="mt-6 rounded-xl bg-muted p-5">
              <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Payment summary</p>
              <dl className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between"><dt>Contract total</dt><dd className="tabular-nums">{formatCurrency(inv.total)}</dd></div>
                <div className="flex justify-between"><dt>Paid so far</dt><dd className="font-medium text-success tabular-nums">{formatCurrency(paidTotal(inv))}</dd></div>
                <div className="flex justify-between border-t border-border pt-2 font-semibold"><dt>Balance due</dt><dd className="tabular-nums">{formatCurrency(balanceOf(inv))}</dd></div>
              </dl>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-card" role="progressbar" aria-label="Paid" aria-valuenow={Math.round((paidTotal(inv) / inv.total) * 100)} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (paidTotal(inv) / inv.total) * 100)}%` }} />
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button variant="secondary" size="sm" disabled={status === "paid"} onClick={() => toast.add({ title: "Reminder sent.", description: `Demo only — no email goes to ${inv.customerName}.` })}>Send reminder</Button>
              <Button variant="secondary" size="sm" onClick={() => toast.add({ title: "PDF prepared.", description: "Demo only — no file is downloaded." })}>Download PDF</Button>
              <Button variant="secondary" size="sm" nativeButton={false} render={<Link to={inv.customerId ? `/customers/${inv.customerId}` : "/customers"} />}>Customer record</Button>
            </div>
            <div className="mt-auto pt-6">
              <p className="text-[10px] font-semibold tracking-wide uppercase">Prototype simulation</p>
              <p className="mt-1.5 text-[11px] leading-4 text-muted-foreground">No card details are collected. No money moves.</p>
            </div>
          </Card>
        </div>
      )}
      {inv && <MilestonesDialog invoice={inv} open={editing} onOpenChange={setEditing} />}
    </>
  )
}
