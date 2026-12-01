import logo from "@/assets/brand/axirecode-logo-clean.png"
import { formatCurrency } from "@/utils/format"
import { quoteTotals, type Quote } from "../types"

type Doc = Pick<Quote, "customerName" | "address" | "lines" | "discountPercent" | "taxPercent" | "taxNote" | "depositPercent"> & Partial<Pick<Quote, "validUntil" | "inclusions" | "paymentTerms">> & { number: string; issuedAt: string }

const issued = (iso: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(iso))

/** Figma: Branded quotation preview. The same document is used in the list preview and the builder's preview step. */
export function QuoteDocument({ quote }: { quote: Doc }) {
  const t = quoteTotals(quote)
  return (
    <div className="paper rounded-xl border border-black/10 p-6 shadow-lg">
      <img src={logo} alt="Axirecode" className="h-10 w-auto mix-blend-multiply" />
      <h3 className="mt-6 text-[22px] leading-7 font-semibold tracking-tight">QUOTATION</h3>
      <p className="mt-1.5 text-xs text-muted-foreground">
        {quote.number} · Issued {issued(quote.issuedAt)}
        {quote.validUntil && ` · Valid until ${issued(`${quote.validUntil}T12:00:00`)}`}
      </p>
      <hr className="my-5 border-border" />
      <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Prepared for</p>
      <p className="mt-2 text-[15px] font-semibold">{quote.customerName || "—"}</p>
      <p className="mt-1 text-xs text-muted-foreground">{quote.address}</p>
      <ul className="mt-6 space-y-3 text-xs">
        {quote.lines.map((l) => (
          <li key={l.id} className="flex justify-between gap-4">
            <span>{l.description}</span>
            <span className="tabular-nums">{formatCurrency(l.amount)}</span>
          </li>
        ))}
      </ul>
      <hr className="my-5 border-border" />
      {t.discount > 0 && (
        <p className="mb-2 flex justify-between text-xs text-muted-foreground">
          <span>Discount ({quote.discountPercent}%)</span>
          <span className="tabular-nums">−{formatCurrency(t.discount)}</span>
        </p>
      )}
      {t.tax > 0 && (
        <p className="mb-2 flex justify-between text-xs text-muted-foreground">
          <span>Tax ({quote.taxPercent}%)</span>
          <span className="tabular-nums">{formatCurrency(t.tax)}</span>
        </p>
      )}
      <p className="flex items-baseline justify-between">
        <span className="text-[15px] font-semibold">Total</span>
        <span className="text-2xl font-semibold tabular-nums">{formatCurrency(t.total)}</span>
      </p>
      {quote.inclusions && quote.inclusions.length > 0 && <p className="mt-4 text-[11px] text-muted-foreground">Includes: {quote.inclusions.join(" · ")}</p>}
      <p className="mt-3 text-[11px] text-muted-foreground">{t.tax === 0 ? `Tax: $0 · ${quote.taxNote}` : quote.taxNote}</p>
    </div>
  )
}
