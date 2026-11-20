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
import { DatePicker } from "@/features/calendar/components/date-picker"
import { filledField } from "@/features/onboarding/field-styles"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { cn } from "@/lib/utils"
import { formatCurrency } from "@/utils/format"
import { useCreateQuote, useQuote, useUpdateQuote } from "../api/get-quotes"
import { inclusionOptions, paymentMethodOptions, paymentTermsOptions, projectTypes, propertyTypes, quoteTotals, urgencies, type NewQuoteInput, type Quote, type QuoteLine } from "../types"
import { QuoteDocument } from "./quote-document"

interface Draft extends NewQuoteInput {
  materials: string
  labor: string
  equipment: string
  materialNotes: string
  subject: string
  cc: string
  sendVia: string
  message: string
}

const emptyDraft: Draft = {
  customerId: null, customerName: "", customerEmail: "", customerPhone: "", address: "", project: "", description: "", lines: [], discountPercent: 0, taxPercent: 0,
  taxNote: "Demo tax-exempt project", depositPercent: 40, status: "draft", validUntil: "", projectType: "Roof replacement", propertyType: "Single-family home", urgency: "Standard",
  requestedStart: "", accessNotes: "", inclusions: ["Debris removal", "Site cleanup"], exclusions: "", internalNotes: "", crewSize: 4, estimatedDays: 3, discountReason: "",
  paymentTerms: "Net 14", paymentMethods: ["Card", "Bank transfer"], materials: "", labor: "", equipment: "", materialNotes: "", subject: "", cc: "", sendVia: "Email",
  message: "Hi! Here’s your quotation. Reply with any questions — happy to adjust.",
}

const steps = ["Select customer", "Select project", "Describe services", "Materials & labor", "Itemized costs", "Discounts & taxes", "Payment milestones", "Preview document", "Send to customer"]
const money = /^\d+(\.\d{1,2})?$/
const pct = (v: number) => Number.isFinite(v) && v >= 0 && v <= 100
const opt = (list: readonly string[]) => list.map((v) => ({ value: v, label: v }))
const num = (v: string) => Number(v.replace(/[^\d.]/g, "")) || 0
const lineAmount = (l: { quantity?: number; unitPrice?: number; amount: number }) => (l.quantity !== undefined && l.unitPrice !== undefined ? Math.round(l.quantity * l.unitPrice * 100) / 100 : l.amount)

/** Returns an error message when the step can't be left yet. */
function validate(step: number, d: Draft): string | null {
  switch (step) {
    case 0: return !d.customerName ? "Choose a customer to continue." : !/^\S+@\S+\.\S+$/.test(d.customerEmail) ? "Enter a valid customer email." : !d.validUntil ? "Choose how long this quotation stays valid." : null
    case 1: return d.project.trim().length < 2 ? "Name the project." : d.address.trim().length < 3 ? "Enter the service address." : null
    case 2: return d.description.trim().length < 10 ? "Describe the work in at least 10 characters." : null
    case 3: return !money.test(d.materials || "x") || !money.test(d.labor || "x") || (d.equipment !== "" && !money.test(d.equipment)) ? "Enter materials and labor as amounts, like 2400 or 3200.50." : !(d.crewSize! >= 1 && d.crewSize! <= 50) ? "Crew size must be between 1 and 50." : !(d.estimatedDays! >= 1) ? "Estimate at least 1 day of work." : null
    case 4: return d.lines.length === 0 ? "Add at least one line." : d.lines.some((l) => !l.description.trim() || !(lineAmount(l) > 0)) ? "Every line needs a description and an amount above $0." : null
    case 5: return !pct(d.discountPercent) || !pct(d.taxPercent) ? "Discount and tax must be between 0 and 100%." : d.discountPercent > 0 && d.discountReason!.trim().length < 3 ? "Add a short reason for the discount." : null
    case 6: return !pct(d.depositPercent) ? "The deposit must be between 0 and 100%." : d.paymentMethods!.length === 0 ? "Accept at least one payment method." : null
    case 8: return /^\S+@\S+\.\S+$/.test(d.customerEmail) ? (d.cc && !d.cc.split(",").every((e) => /^\S+@\S+\.\S+$/.test(e.trim())) ? "Check the CC addresses (comma separated)." : null) : "Enter a valid email address to send to."
    default: return null
  }
}

function Field({ label, htmlFor, children, hint, wide }: { label: string; htmlFor: string; children: React.ReactNode; hint?: string; wide?: boolean }) {
  return (
    <div className={cn("space-y-2", wide && "sm:col-span-2")}>
      <label htmlFor={htmlFor} className="block text-[11px] font-semibold">
        {label}
      </label>
      {children}
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  )
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-4 text-sm font-semibold">{title}</h3>
      <div className="grid gap-5 sm:grid-cols-2">{children}</div>
    </section>
  )
}

/** Multi-select chips, e.g. what's included. */
function Chips({ label, options, value, onChange }: { label: string; options: readonly string[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value.includes(o)
        return (
          <button key={o} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])} className={cn("h-9 cursor-pointer rounded-lg px-3.5 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring", on ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/70")}>
            {on && "✓ "}
            {o}
          </button>
        )
      })}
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
      const seed = (id: string, description: string, category: "materials" | "labor" | "other", value: string) => ({ id, description, category, quantity: 1, unitPrice: Number(value), amount: Number(value) })
      patch({
        lines: [seed("m", "Materials & underlayment", "materials", draft.materials), seed("w", "Installation labor", "labor", draft.labor), seed("e", "Equipment & disposal", "other", draft.equipment || "0")].filter((l) => l.amount > 0),
      })
    }
    setFurthest((f) => Math.max(f, step + 1))
    goTo(step + 1)
  }

  const toInput = (status: NewQuoteInput["status"]): NewQuoteInput => ({
    customerId: draft.customerId, customerName: draft.customerName, customerEmail: draft.customerEmail, customerPhone: draft.customerPhone, address: draft.address, project: draft.project,
    description: draft.description, lines: draft.lines.map((l) => ({ ...l, amount: lineAmount(l) })), discountPercent: draft.discountPercent, taxPercent: draft.taxPercent, taxNote: draft.taxNote,
    depositPercent: draft.depositPercent, validUntil: draft.validUntil, projectType: draft.projectType, propertyType: draft.propertyType, urgency: draft.urgency, requestedStart: draft.requestedStart,
    accessNotes: draft.accessNotes, inclusions: draft.inclusions, exclusions: draft.exclusions, internalNotes: draft.internalNotes, crewSize: draft.crewSize, estimatedDays: draft.estimatedDays,
    discountReason: draft.discountReason, paymentTerms: draft.paymentTerms, paymentMethods: draft.paymentMethods, status,
  })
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

  const setLine = (id: string, p: Partial<QuoteLine>) =>
    patch({
      lines: draft.lines.map((l) => {
        if (l.id !== id) return l
        const merged = { ...l, ...p }
        return { ...merged, amount: lineAmount(merged) }
      }),
    })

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
            <div className="mt-6 grid grid-cols-2 gap-3">
              <Button variant="secondary" className="w-full" nativeButton={false} render={<Link to="/quotations" />}>
                Quotations
              </Button>
              <Button className="w-full" disabled={!draft.customerName || saving} onClick={() => finish("draft")}>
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
                  <Group title="Who is this for?">
                    <Field label="Customer" htmlFor="qb-customer" wide>
                      <Dropdown
                        id="qb-customer"
                        value={draft.customerId ?? ""}
                        options={customerOptions}
                        placeholder="Choose a customer"
                        className={filledField}
                        onChange={(id) => {
                          const c = customers?.data.find((x) => x.id === id)
                          if (c) patch({ customerId: c.id, customerName: c.name, customerEmail: c.email, customerPhone: c.phone, address: c.properties[0] ? `${c.properties[0].address} · ${c.properties[0].city}` : draft.address })
                        }}
                      />
                    </Field>
                    {draft.customerName && (
                      <>
                        <Field label="Email" htmlFor="qb-cust-email">
                          <Input id="qb-cust-email" type="email" className={filledField} value={draft.customerEmail} onChange={(e) => patch({ customerEmail: e.target.value })} />
                        </Field>
                        <Field label="Phone" htmlFor="qb-cust-phone">
                          <Input id="qb-cust-phone" type="tel" className={filledField} value={draft.customerPhone ?? ""} onChange={(e) => patch({ customerPhone: e.target.value })} />
                        </Field>
                      </>
                    )}
                  </Group>
                  {draft.customerName && (
                    <>
                      <div className="rounded-xl bg-muted p-5">
                        <p className="text-xl font-semibold">{draft.customerName}</p>
                        <p className="mt-2 text-xs leading-5 text-muted-foreground">{draft.address}</p>
                      </div>
                      <Group title="Quotation">
                        <Field label="Valid until" htmlFor="qb-valid" hint="After this date the quotation expires.">
                          <DatePicker id="qb-valid" value={draft.validUntil ?? ""} onChange={(v) => patch({ validUntil: v })} placeholder="Choose an expiry date" />
                        </Field>
                        <Field label="Urgency" htmlFor="qb-urgency">
                          <Dropdown id="qb-urgency" className={filledField} value={draft.urgency ?? "Standard"} onChange={(v) => patch({ urgency: v })} options={opt(urgencies)} />
                        </Field>
                      </Group>
                    </>
                  )}
                </div>
              )}
              {step === 1 && (
                <div className="space-y-8">
                  <Group title="Project">
                    <Field label="Project name" htmlFor="qb-project">
                      <Input id="qb-project" className={filledField} placeholder="e.g. Roof replacement — 418 Oakridge" value={draft.project} onChange={(e) => patch({ project: e.target.value })} />
                    </Field>
                    <Field label="Project type" htmlFor="qb-type">
                      <Dropdown id="qb-type" className={filledField} value={draft.projectType ?? ""} onChange={(v) => patch({ projectType: v })} options={opt(projectTypes)} />
                    </Field>
                    <Field label="Property type" htmlFor="qb-prop">
                      <Dropdown id="qb-prop" className={filledField} value={draft.propertyType ?? ""} onChange={(v) => patch({ propertyType: v })} options={opt(propertyTypes)} />
                    </Field>
                    <Field label="Requested start date" htmlFor="qb-start">
                      <DatePicker id="qb-start" value={draft.requestedStart ?? ""} onChange={(v) => patch({ requestedStart: v })} placeholder="Choose a start date" />
                    </Field>
                  </Group>
                  <Group title="Location">
                    <Field label="Service address" htmlFor="qb-address" wide>
                      {customer && customer.properties.length > 1 ? (
                        <Dropdown id="qb-address" className={filledField} value={draft.address} onChange={(v) => patch({ address: v })} options={customer.properties.map((p) => ({ value: `${p.address} · ${p.city}`, label: `${p.address} · ${p.city}` }))} />
                      ) : (
                        <Input id="qb-address" className={filledField} value={draft.address} onChange={(e) => patch({ address: e.target.value })} />
                      )}
                    </Field>
                    <Field label="Access notes" htmlFor="qb-access" hint="Gate codes, pets, parking, who to call on arrival." wide>
                      <Textarea id="qb-access" rows={3} className="rounded-lg border-transparent bg-muted text-xs" value={draft.accessNotes ?? ""} onChange={(e) => patch({ accessNotes: e.target.value })} />
                    </Field>
                  </Group>
                </div>
              )}
              {step === 2 && (
                <div className="space-y-8">
                  <Field label="Scope of work" htmlFor="qb-desc" hint={`${draft.description.trim().length} characters`}>
                    <Textarea id="qb-desc" rows={6} className="min-h-32 rounded-lg border-transparent bg-muted text-xs" placeholder="What will be done, and what is included?" value={draft.description} onChange={(e) => patch({ description: e.target.value })} />
                  </Field>
                  <div className="space-y-3">
                    <p className="text-[11px] font-semibold">Included in the price</p>
                    <Chips label="Included in the price" options={inclusionOptions} value={draft.inclusions ?? []} onChange={(v) => patch({ inclusions: v })} />
                  </div>
                  <Group title="Details">
                    <Field label="Exclusions" htmlFor="qb-excl" hint="Anything the customer might assume is covered but isn’t.">
                      <Textarea id="qb-excl" rows={3} className="rounded-lg border-transparent bg-muted text-xs" value={draft.exclusions ?? ""} onChange={(e) => patch({ exclusions: e.target.value })} />
                    </Field>
                    <Field label="Internal notes" htmlFor="qb-internal" hint="Only visible to your team.">
                      <Textarea id="qb-internal" rows={3} className="rounded-lg border-transparent bg-muted text-xs" value={draft.internalNotes ?? ""} onChange={(e) => patch({ internalNotes: e.target.value })} />
                    </Field>
                  </Group>
                </div>
              )}
              {step === 3 && (
                <div className="space-y-8">
                  <Group title="Costs">
                    <Field label="Materials ($)" htmlFor="qb-materials" hint="Shingles, underlayment, fittings…">
                      <Input id="qb-materials" inputMode="decimal" className={filledField} placeholder="2400" value={draft.materials} onChange={(e) => patch({ materials: e.target.value })} />
                    </Field>
                    <Field label="Labor ($)" htmlFor="qb-labor" hint="Crew time and installation">
                      <Input id="qb-labor" inputMode="decimal" className={filledField} placeholder="3200" value={draft.labor} onChange={(e) => patch({ labor: e.target.value })} />
                    </Field>
                    <Field label="Equipment & disposal ($)" htmlFor="qb-equipment" hint="Optional · dumpsters, lifts, haul-away">
                      <Input id="qb-equipment" inputMode="decimal" className={filledField} placeholder="0" value={draft.equipment} onChange={(e) => patch({ equipment: e.target.value })} />
                    </Field>
                    <Field label="Material notes" htmlFor="qb-matnotes" hint="Brand, colour, grade">
                      <Input id="qb-matnotes" className={filledField} value={draft.materialNotes} onChange={(e) => patch({ materialNotes: e.target.value })} />
                    </Field>
                  </Group>
                  <Group title="Crew & time">
                    <Field label="Crew size" htmlFor="qb-crew">
                      <Input id="qb-crew" type="number" min={1} max={50} className={filledField} value={draft.crewSize ?? ""} onChange={(e) => patch({ crewSize: Number(e.target.value) })} />
                    </Field>
                    <Field label="Estimated days on site" htmlFor="qb-days">
                      <Input id="qb-days" type="number" min={1} className={filledField} value={draft.estimatedDays ?? ""} onChange={(e) => patch({ estimatedDays: Number(e.target.value) })} />
                    </Field>
                  </Group>
                </div>
              )}
              {step === 4 && (
                <div className="space-y-3">
                  <div className="hidden grid-cols-[minmax(0,1fr)_130px_70px_110px_90px_40px] gap-3 px-1 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase lg:grid">
                    <span>Description</span>
                    <span>Category</span>
                    <span>Qty</span>
                    <span>Unit price</span>
                    <span className="text-right">Amount</span>
                    <span />
                  </div>
                  {draft.lines.map((l) => (
                    <div key={l.id} className="grid grid-cols-2 items-center gap-3 rounded-xl bg-muted/50 p-3 lg:grid-cols-[minmax(0,1fr)_130px_70px_110px_90px_40px] lg:bg-transparent lg:p-0">
                      <Input aria-label="Description" className={cn(filledField, "col-span-2 lg:col-span-1")} value={l.description} onChange={(e) => setLine(l.id, { description: e.target.value })} />
                      <Dropdown value={l.category ?? "other"} onChange={(v) => setLine(l.id, { category: v as QuoteLine["category"] })} className={filledField} options={[{ value: "materials", label: "Materials" }, { value: "labor", label: "Labor" }, { value: "other", label: "Other" }]} />
                      <Input aria-label="Quantity" inputMode="decimal" className={filledField} value={l.quantity ?? 1} onChange={(e) => setLine(l.id, { quantity: num(e.target.value), unitPrice: l.unitPrice ?? l.amount })} />
                      <Input aria-label="Unit price" inputMode="decimal" className={filledField} value={(l.unitPrice ?? l.amount) || ""} placeholder="0" onChange={(e) => setLine(l.id, { unitPrice: num(e.target.value), quantity: l.quantity ?? 1 })} />
                      <p className="text-right text-xs font-semibold tabular-nums">{formatCurrency(lineAmount(l))}</p>
                      <button type="button" aria-label={`Remove ${l.description || "line"}`} onClick={() => patch({ lines: draft.lines.filter((x) => x.id !== l.id) })} className="grid size-10 cursor-pointer place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
                        <Icon name="close" size={16} />
                      </button>
                    </div>
                  ))}
                  <Button variant="secondary" className="w-[150px]" onClick={() => patch({ lines: [...draft.lines, { id: `l${Date.now()}`, description: "", amount: 0, category: "other", quantity: 1, unitPrice: 0 }] })}>
                    + Add line
                  </Button>
                  <p className="pt-3 text-sm font-semibold">Subtotal · {formatCurrency(totals.subtotal)}</p>
                </div>
              )}
              {step === 5 && (
                <div className="space-y-6">
                  <Group title="Discount">
                    <Field label="Discount (%)" htmlFor="qb-discount">
                      <Input id="qb-discount" inputMode="decimal" className={filledField} value={draft.discountPercent || ""} placeholder="0" onChange={(e) => patch({ discountPercent: num(e.target.value) })} />
                    </Field>
                    <Field label="Reason" htmlFor="qb-reason" hint={draft.discountPercent > 0 ? "Required when a discount is applied." : "Optional"}>
                      <Input id="qb-reason" className={filledField} placeholder="e.g. Repeat customer" value={draft.discountReason ?? ""} onChange={(e) => patch({ discountReason: e.target.value })} />
                    </Field>
                  </Group>
                  <Group title="Tax">
                    <Field label="Tax (%)" htmlFor="qb-tax">
                      <Input id="qb-tax" inputMode="decimal" className={filledField} value={draft.taxPercent || ""} placeholder="0" onChange={(e) => patch({ taxPercent: num(e.target.value) })} />
                    </Field>
                    <Field label="Tax note" htmlFor="qb-taxnote">
                      <Input id="qb-taxnote" className={filledField} value={draft.taxNote} onChange={(e) => patch({ taxNote: e.target.value })} />
                    </Field>
                  </Group>
                  <p className="text-xs text-muted-foreground">
                    Subtotal {formatCurrency(totals.subtotal)} − discount {formatCurrency(totals.discount)} + tax {formatCurrency(totals.tax)} = <strong className="text-foreground">{formatCurrency(totals.total)}</strong>
                  </p>
                </div>
              )}
              {step === 6 && (
                <div className="space-y-8">
                  <Group title="Schedule">
                    <Field label="Deposit (%)" htmlFor="qb-deposit" hint="Collected when the quotation is accepted.">
                      <Input id="qb-deposit" inputMode="decimal" className={filledField} value={draft.depositPercent || ""} placeholder="40" onChange={(e) => patch({ depositPercent: num(e.target.value) })} />
                    </Field>
                    <Field label="Balance due" htmlFor="qb-terms">
                      <Dropdown id="qb-terms" className={filledField} value={draft.paymentTerms ?? "Net 14"} onChange={(v) => patch({ paymentTerms: v })} options={opt(paymentTermsOptions)} />
                    </Field>
                  </Group>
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
                  <div className="space-y-3">
                    <p className="text-[11px] font-semibold">Accepted payment methods</p>
                    <Chips label="Accepted payment methods" options={paymentMethodOptions} value={draft.paymentMethods ?? []} onChange={(v) => patch({ paymentMethods: v })} />
                  </div>
                </div>
              )}
              {step === 7 && (
                <div className="space-y-4">
                  <QuoteDocument quote={{ ...draft, number: existing?.number ?? "Q-NEW", issuedAt: previewDate }} />
                  <p className="text-xs text-muted-foreground">
                    {draft.depositPercent}% deposit: {formatCurrency(totals.deposit)} · {100 - draft.depositPercent}% on completion: {formatCurrency(totals.balance)} · {draft.paymentTerms} · {(draft.paymentMethods ?? []).join(", ")}
                  </p>
                </div>
              )}
              {step === 8 && (
                <div className="space-y-6">
                  <Group title="Delivery">
                    <Field label="Send to" htmlFor="qb-email">
                      <Input id="qb-email" type="email" className={filledField} value={draft.customerEmail} onChange={(e) => patch({ customerEmail: e.target.value })} />
                    </Field>
                    <Field label="CC" htmlFor="qb-cc" hint="Comma-separated, optional">
                      <Input id="qb-cc" className={filledField} placeholder="partner@example.com" value={draft.cc} onChange={(e) => patch({ cc: e.target.value })} />
                    </Field>
                    <Field label="Send by" htmlFor="qb-via">
                      <Dropdown id="qb-via" className={filledField} value={draft.sendVia} onChange={(v) => patch({ sendVia: v })} options={opt(["Email", "SMS", "Email + SMS"])} />
                    </Field>
                    <Field label="Subject" htmlFor="qb-subject">
                      <Input id="qb-subject" className={filledField} placeholder={`Your quotation for ${draft.project || "your project"}`} value={draft.subject} onChange={(e) => patch({ subject: e.target.value })} />
                    </Field>
                    <Field label="Message" htmlFor="qb-message" wide>
                      <Textarea id="qb-message" rows={5} className="rounded-lg border-transparent bg-muted text-xs" value={draft.message} onChange={(e) => patch({ message: e.target.value })} />
                    </Field>
                  </Group>
                  <p className="text-[11px] text-muted-foreground">Demo only — no real message is sent. The quotation moves to Sent.</p>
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
