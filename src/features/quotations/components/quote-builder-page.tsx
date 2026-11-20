import { useMemo, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { Dropdown } from "@/components/forms/dropdown"
import { BusinessClock } from "@/components/shared/business-clock"
import { ErrorState } from "@/components/shared/error-state"
import { Icon } from "@/components/shared/icon"
import { PageHeader } from "@/components/shared/page-header"
import { useCustomers } from "@/features/customers/api/get-customers"
import { filledField } from "@/features/onboarding/field-styles"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { cn } from "@/lib/utils"
import { formatCurrency } from "@/utils/format"
import { useCreateQuote, useQuote, useUpdateQuote } from "../api/get-quotes"
import { quoteTotals, type NewQuoteInput, type Quote } from "../types"
import { QuoteDocument } from "./quote-document"

interface Draft extends NewQuoteInput {
  materials: string
  labor: string
  message: string
}

const emptyDraft: Draft = {
  customerId: null, customerName: "", customerEmail: "", address: "", project: "", description: "", lines: [], discountPercent: 0, taxPercent: 0,
  taxNote: "Demo tax-exempt project", depositPercent: 40, status: "draft", materials: "", labor: "", message: "Hi! Here’s your quotation. Reply with any questions — happy to adjust.",
}

const steps = ["Select customer", "Select project", "Describe services", "Materials & labor", "Itemized costs", "Discounts & taxes", "Payment milestones", "Preview document", "Send to customer"]
const money = /^\d+(\.\d{1,2})?$/
const pct = (v: number) => Number.isFinite(v) && v >= 0 && v <= 100

/** Returns an error message when the step can't be left yet. */
function validate(step: number, d: Draft): string | null {
  switch (step) {
    case 0: return d.customerName ? null : "Choose a customer to continue."
    case 1: return d.project.trim().length < 2 ? "Name the project." : d.address.trim().length < 3 ? "Enter the service address." : null
    case 2: return d.description.trim().length < 10 ? "Describe the work in at least 10 characters." : null
    case 3: return !money.test(d.materials || "x") || !money.test(d.labor || "x") ? "Enter materials and labor as amounts, like 2400 or 3200.50." : null
    case 4: return d.lines.length === 0 ? "Add at least one line." : d.lines.some((l) => !l.description.trim() || !(l.amount > 0)) ? "Every line needs a description and an amount above $0." : null
    case 5: return !pct(d.discountPercent) || !pct(d.taxPercent) ? "Discount and tax must be between 0 and 100%." : null
    case 6: return !pct(d.depositPercent) ? "The deposit must be between 0 and 100%." : null
    case 8: return /^\S+@\S+\.\S+$/.test(d.customerEmail) ? null : "Enter a valid email address to send to."
    default: return null
  }
}

function Field({ label, htmlFor, children, hint }: { label: string; htmlFor: string; children: React.ReactNode; hint?: string }) {
  return (
    <div className="space-y-2">
      <label htmlFor={htmlFor} className="block text-[11px] font-semibold">
        {label}
      </label>
      {children}
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  )
}

function toDraft(q: Quote): Draft {
  const rest: NewQuoteInput = { ...q }
  for (const k of ["id", "number", "issuedAt", "updatedAt"] as const) delete (rest as Partial<Quote>)[k]
  const sum = (re: RegExp) => String(rest.lines.filter((l) => re.test(l.description)).reduce((n, l) => n + l.amount, 0) || "")
  return { ...emptyDraft, ...rest, materials: sum(/material/i), labor: sum(/labor/i) }
}

export default function QuoteBuilderPage() {
  const { quoteId } = useParams()
  const navigate = useNavigate()
  const [timezone, setTimezone] = useBusinessTimezone()
  const existing = useQuote(quoteId)
  return (
    <>
      <PageHeader title="Quotations" description="Win the work, with a better proposal." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      {existing.error ? (
        <ErrorState title="We couldn’t load that quotation" description="It may have been removed, or the link is wrong." details={existing.error.message} onRetry={() => navigate("/quotations")} />
      ) : quoteId && !existing.data ? (
        <Skeleton className="h-[560px]" />
      ) : (
        <Builder key={quoteId ?? "new"} quoteId={quoteId} existing={existing.data} initial={existing.data ? toDraft(existing.data) : emptyDraft} />
      )}
    </>
  )
}

function Builder({ quoteId, existing, initial }: { quoteId?: string; existing?: Quote; initial: Draft }) {
  const navigate = useNavigate()
  const { data: customers } = useCustomers({ page: 1, pageSize: 100 })
  const create = useCreateQuote()
  const update = useUpdateQuote()
  const [draft, setDraft] = useState<Draft>(initial)
  const [step, setStep] = useState(0)
  const [furthest, setFurthest] = useState(quoteId ? 8 : 0)
  const [showError, setShowError] = useState(false)
  const [previewDate] = useState(() => new Date().toISOString())

  const patch = (p: Partial<Draft>) => setDraft((d) => ({ ...d, ...p }))
  const totals = useMemo(() => quoteTotals(draft), [draft])
  const error = validate(step, draft)
  const number = existing?.number ?? "New quotation"
  const customerOptions = (customers?.data ?? []).map((c) => ({ value: c.id, label: `${c.name} · ${c.email}` }))
  const customer = customers?.data.find((c) => c.id === draft.customerId)

  const goTo = (n: number) => {
    setShowError(false)
    setStep(n)
  }
  const next = () => {
    if (error) return setShowError(true)
    // Leaving the materials step seeds the itemized list once.
    if (step === 3 && draft.lines.length === 0) {
      const lines = [
        { id: "m", description: "Materials & underlayment", amount: Number(draft.materials) },
        { id: "w", description: "Installation labor", amount: Number(draft.labor) },
      ].filter((l) => l.amount > 0)
      patch({ lines })
    }
    setFurthest((f) => Math.max(f, step + 1))
    goTo(step + 1)
  }

  const toInput = (status: NewQuoteInput["status"]): NewQuoteInput => {
    return { customerId: draft.customerId, customerName: draft.customerName, customerEmail: draft.customerEmail, address: draft.address, project: draft.project, description: draft.description, lines: draft.lines, discountPercent: draft.discountPercent, taxPercent: draft.taxPercent, taxNote: draft.taxNote, depositPercent: draft.depositPercent, status }
  }
  const finish = (status: "draft" | "sent") => {
    const done = (n: string) => {
      toast.add({ title: status === "sent" ? `${n} sent to ${draft.customerName}.` : `${n} saved as a draft.`, description: status === "sent" ? "Demo only — no real email is sent." : undefined })
      navigate("/quotations")
    }
    const fail = (e: Error) => toast.add({ title: "Couldn’t save the quotation", description: e.message })
    if (quoteId) update.mutate({ id: quoteId, patch: toInput(status) }, { onSuccess: (q) => done(q.number), onError: fail })
    else create.mutate(toInput(status), { onSuccess: (q) => done(q.number), onError: fail })
  }
  const saving = create.isPending || update.isPending

  const setLine = (id: string, p: Partial<{ description: string; amount: number }>) => patch({ lines: draft.lines.map((l) => (l.id === id ? { ...l, ...p } : l)) })

  return (
    <>
        <div className="grid items-start gap-5 xl:grid-cols-[292px_minmax(0,1fr)]">
          <Card className="gap-0 p-5">
            <h2 className="text-[22px] leading-7 font-semibold tracking-tight">A better proposal.</h2>
            <p className="mt-2 text-xs text-muted-foreground">{number}{draft.project && ` · ${draft.project}`}</p>
            <Badge variant="success" className="mt-4 h-[25px] w-fit text-[10px]">
              Guided demo · Prefilled data
            </Badge>
            <ol className="mt-6 space-y-1">
              {steps.map((label, i) => {
                const done = i < step || (i < furthest && i !== step)
                const reachable = i <= furthest
                return (
                  <li key={label}>
                    <button
                      type="button"
                      disabled={!reachable}
                      aria-current={i === step ? "step" : undefined}
                      onClick={() => goTo(i)}
                      className={cn("flex h-11 w-full items-center gap-4 rounded-lg px-3.5 text-left text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring", i === step ? "bg-primary font-semibold text-primary-foreground" : reachable ? "cursor-pointer hover:bg-muted" : "cursor-not-allowed text-muted-foreground")}
                    >
                      <span className="w-4 text-[11px] tabular-nums">{done && i !== step ? "✓" : String(i + 1).padStart(2, "0")}</span>
                      {label}
                    </button>
                  </li>
                )
              })}
            </ol>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button variant="secondary" className="w-[150px]" nativeButton={false} render={<Link to="/quotations" />}>
                Quotations
              </Button>
              <Button variant="secondary" className="w-[150px]" disabled={!draft.customerName || saving} onClick={() => finish("draft")}>
                Save draft
              </Button>
            </div>
          </Card>

          <Card className="gap-0 p-8">
            <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
              Step {String(step + 1).padStart(2, "0")} of 09
            </p>
            <h2 className="mt-3 text-[28px] leading-9 font-semibold tracking-tight">{steps[step]}</h2>
            <p className="mt-2 text-xs text-muted-foreground">Build a clear proposal. Keep pricing and approvals easy to follow.</p>

            <div className="mt-8 min-h-[380px]">
              {step === 0 && (
                <div className="space-y-8">
                  <Field label="Customer" htmlFor="qb-customer">
                    <Dropdown
                      id="qb-customer"
                      value={draft.customerId ?? ""}
                      options={customerOptions}
                      placeholder="Choose a customer"
                      className={filledField}
                      onChange={(id) => {
                        const c = customers?.data.find((x) => x.id === id)
                        if (c) patch({ customerId: c.id, customerName: c.name, customerEmail: c.email, address: c.properties[0] ? `${c.properties[0].address} · ${c.properties[0].city}` : draft.address })
                      }}
                    />
                  </Field>
                  {draft.customerName && (
                    <div>
                      <h3 className="text-sm font-semibold">Selected customer</h3>
                      <div className="mt-3 rounded-xl bg-muted p-5">
                        <p className="text-xl font-semibold">{draft.customerName}</p>
                        <p className="mt-3 space-y-1 text-xs leading-5 text-muted-foreground">
                          {customer?.phone}
                          <br />
                          {draft.customerEmail}
                          <br />
                          {draft.address}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
              {step === 1 && (
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Project" htmlFor="qb-project">
                    <Input id="qb-project" className={filledField} placeholder="e.g. Roof replacement" value={draft.project} onChange={(e) => patch({ project: e.target.value })} />
                  </Field>
                  <Field label="Service address" htmlFor="qb-address">
                    {customer && customer.properties.length > 1 ? (
                      <Dropdown id="qb-address" className={filledField} value={draft.address} onChange={(v) => patch({ address: v })} options={customer.properties.map((p) => ({ value: `${p.address} · ${p.city}`, label: `${p.address} · ${p.city}` }))} />
                    ) : (
                      <Input id="qb-address" className={filledField} value={draft.address} onChange={(e) => patch({ address: e.target.value })} />
                    )}
                  </Field>
                </div>
              )}
              {step === 2 && (
                <Field label="Scope of work" htmlFor="qb-desc" hint={`${draft.description.trim().length} characters`}>
                  <Textarea id="qb-desc" rows={8} className="min-h-40 rounded-lg border-transparent bg-muted text-xs" placeholder="What will be done, and what is included?" value={draft.description} onChange={(e) => patch({ description: e.target.value })} />
                </Field>
              )}
              {step === 3 && (
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Materials ($)" htmlFor="qb-materials" hint="Shingles, underlayment, fittings…">
                    <Input id="qb-materials" inputMode="decimal" className={filledField} placeholder="2400" value={draft.materials} onChange={(e) => patch({ materials: e.target.value })} />
                  </Field>
                  <Field label="Labor ($)" htmlFor="qb-labor" hint="Crew time and installation">
                    <Input id="qb-labor" inputMode="decimal" className={filledField} placeholder="3200" value={draft.labor} onChange={(e) => patch({ labor: e.target.value })} />
                  </Field>
                </div>
              )}
              {step === 4 && (
                <div className="space-y-3">
                  {draft.lines.map((l) => (
                    <div key={l.id} className="grid grid-cols-[minmax(0,1fr)_130px_40px] items-center gap-3">
                      <Input aria-label="Description" className={filledField} value={l.description} onChange={(e) => setLine(l.id, { description: e.target.value })} />
                      <Input aria-label="Amount" inputMode="decimal" className={filledField} value={l.amount || ""} placeholder="0" onChange={(e) => setLine(l.id, { amount: Number(e.target.value.replace(/[^\d.]/g, "")) || 0 })} />
                      <button type="button" aria-label={`Remove ${l.description || "line"}`} onClick={() => patch({ lines: draft.lines.filter((x) => x.id !== l.id) })} className="grid size-10 cursor-pointer place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
                        <Icon name="close" size={16} />
                      </button>
                    </div>
                  ))}
                  <Button variant="secondary" className="w-[150px]" onClick={() => patch({ lines: [...draft.lines, { id: `l${Date.now()}`, description: "", amount: 0 }] })}>
                    + Add line
                  </Button>
                  <p className="pt-3 text-sm font-semibold">Subtotal · {formatCurrency(totals.subtotal)}</p>
                </div>
              )}
              {step === 5 && (
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Discount (%)" htmlFor="qb-discount">
                    <Input id="qb-discount" inputMode="decimal" className={filledField} value={draft.discountPercent || ""} placeholder="0" onChange={(e) => patch({ discountPercent: Number(e.target.value.replace(/[^\d.]/g, "")) || 0 })} />
                  </Field>
                  <Field label="Tax (%)" htmlFor="qb-tax">
                    <Input id="qb-tax" inputMode="decimal" className={filledField} value={draft.taxPercent || ""} placeholder="0" onChange={(e) => patch({ taxPercent: Number(e.target.value.replace(/[^\d.]/g, "")) || 0 })} />
                  </Field>
                  <div className="sm:col-span-2">
                    <Field label="Tax note" htmlFor="qb-taxnote">
                      <Input id="qb-taxnote" className={filledField} value={draft.taxNote} onChange={(e) => patch({ taxNote: e.target.value })} />
                    </Field>
                  </div>
                  <p className="text-xs text-muted-foreground sm:col-span-2">
                    Subtotal {formatCurrency(totals.subtotal)} − discount {formatCurrency(totals.discount)} + tax {formatCurrency(totals.tax)} = <strong className="text-foreground">{formatCurrency(totals.total)}</strong>
                  </p>
                </div>
              )}
              {step === 6 && (
                <div className="space-y-6">
                  <Field label="Deposit (%)" htmlFor="qb-deposit" hint="Collected when the quotation is accepted.">
                    <Input id="qb-deposit" inputMode="decimal" className={cn(filledField, "max-w-48")} value={draft.depositPercent || ""} placeholder="40" onChange={(e) => patch({ depositPercent: Number(e.target.value.replace(/[^\d.]/g, "")) || 0 })} />
                  </Field>
                  <div className="grid max-w-xl gap-4 sm:grid-cols-2">
                    <div className="rounded-xl bg-muted p-5">
                      <p className="text-[11px] text-muted-foreground">{draft.depositPercent}% deposit</p>
                      <p className="mt-1.5 text-2xl font-semibold">{formatCurrency(totals.deposit)}</p>
                    </div>
                    <div className="rounded-xl bg-muted p-5">
                      <p className="text-[11px] text-muted-foreground">{100 - draft.depositPercent}% on completion</p>
                      <p className="mt-1.5 text-2xl font-semibold">{formatCurrency(totals.balance)}</p>
                    </div>
                  </div>
                </div>
              )}
              {step === 7 && (
                <div className="space-y-4">
                  <QuoteDocument quote={{ ...draft, number: existing?.number ?? "Q-NEW", issuedAt: previewDate }} />
                  <p className="text-xs text-muted-foreground">
                    {draft.depositPercent}% deposit: {formatCurrency(totals.deposit)} · {100 - draft.depositPercent}% completion: {formatCurrency(totals.balance)}
                  </p>
                </div>
              )}
              {step === 8 && (
                <div className="grid max-w-2xl gap-5">
                  <Field label="Send to" htmlFor="qb-email">
                    <Input id="qb-email" type="email" className={filledField} value={draft.customerEmail} onChange={(e) => patch({ customerEmail: e.target.value })} />
                  </Field>
                  <Field label="Message" htmlFor="qb-message">
                    <Textarea id="qb-message" rows={5} className="rounded-lg border-transparent bg-muted text-xs" value={draft.message} onChange={(e) => patch({ message: e.target.value })} />
                  </Field>
                  <p className="text-[11px] text-muted-foreground">Demo only — no real email is sent. The quotation moves to Sent.</p>
                </div>
              )}
              {showError && error && (
                <p role="alert" className="mt-5 text-xs text-destructive">
                  {error}
                </p>
              )}
            </div>

            <hr className="mt-8 border-border" />
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-[13px] font-semibold">
                {number} · {formatCurrency(totals.total)} total
              </p>
              <div className="flex gap-3">
                {step === 0 ? (
                  <Button variant="secondary" className="w-[150px]" nativeButton={false} render={<Link to="/quotations" />}>
                    Quotations
                  </Button>
                ) : (
                  <Button variant="secondary" className="w-[150px]" onClick={() => goTo(step - 1)}>
                    {steps[step - 1]}
                  </Button>
                )}
                {step < 8 ? (
                  <Button className="w-[150px]" onClick={next}>
                    {steps[step + 1]}
                  </Button>
                ) : (
                  <Button className="w-[170px]" disabled={saving} onClick={() => (error ? setShowError(true) : finish("sent"))}>
                    {saving ? "Sending…" : "Send quotation"}
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </div>
    </>
  )
}
