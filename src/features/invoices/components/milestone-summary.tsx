import { Badge } from "@/components/ui/badge"
import { formatCurrency } from "@/utils/format"
import { milestones, type Invoice } from "../types"

const stamp = (iso: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(iso))
const dueLabel = (ymd: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(`${ymd}T12:00:00`))

/** Figma: Financial / Milestone summary. One block per payment milestone. */
export function MilestoneSummary({ invoice }: { invoice: Invoice }) {
  const list = milestones(invoice)
  return (
    <ul className="space-y-5 rounded-xl bg-muted p-5">
      {list.map((m) => (
        <li key={m.kind}>
          <Badge variant={m.payment ? "success" : "warning"} className="h-[25px] w-fit text-[10px]">
            {m.percent}% · {m.payment ? `${m.label === "Deposit" ? "Deposit" : "Balance"} received` : m.kind === "deposit" ? "Deposit due" : "Due on completion"}
          </Badge>
          <p className="mt-3 text-[26px] leading-8 font-semibold tracking-tight">{formatCurrency(m.amount)}</p>
          <p className="mt-1.5 text-xs text-muted-foreground">{m.payment ? `${m.payment.note} · ${stamp(m.payment.at)}` : `Due ${dueLabel(invoice.dueDate)}`}</p>
        </li>
      ))}
    </ul>
  )
}
