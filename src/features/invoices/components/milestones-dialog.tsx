import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { toast } from "@/components/ui/toast"
import { Icon } from "@/components/shared/icon"
import { formatCurrency } from "@/utils/format"
import { useSetDeposit } from "../api/get-invoices"
import { milestones, type Invoice } from "../types"
import { MilestoneSummary } from "./milestone-summary"

/** Figma: Overlay / Milestones. The deposit moves in 5% steps and the balance recalculates. */
export function MilestonesDialog({ invoice, open, onOpenChange }: { invoice: Invoice; open: boolean; onOpenChange: (o: boolean) => void }) {
  const set = useSetDeposit()
  const locked = milestones(invoice).some((m) => m.payment)
  const step = (delta: number) => {
    const next = Math.min(100, Math.max(0, invoice.depositPercent + delta))
    if (next === invoice.depositPercent) return
    set.mutate({ id: invoice.id, depositPercent: next }, { onError: (e) => toast.add({ title: "Couldn’t change the split", description: e.message }) })
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="max-h-[92svh] gap-0 overflow-y-auto rounded-2xl p-8 sm:max-w-[640px]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <DialogTitle className="text-2xl leading-8 font-semibold tracking-tight">Milestones</DialogTitle>
            <DialogDescription className="mt-2 text-xs text-muted-foreground">Set the split that works for this job.</DialogDescription>
          </div>
          <button type="button" aria-label="Close" onClick={() => onOpenChange(false)} className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
            <Icon name="close" size={20} />
          </button>
        </div>
        <p className="mt-6 text-[15px] font-semibold">Contract total: {formatCurrency(invoice.total)}</p>
        <div className="mt-6">
          <MilestoneSummary invoice={invoice} />
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button variant="secondary" className="w-[150px]" disabled={locked || set.isPending || invoice.depositPercent <= 0} onClick={() => step(-5)}>
            − 5% deposit
          </Button>
          <Button variant="secondary" className="w-[150px]" disabled={locked || set.isPending || invoice.depositPercent >= 100} onClick={() => step(5)}>
            + 5% deposit
          </Button>
        </div>
        <p className="mt-5 max-w-sm text-xs leading-5 text-muted-foreground">{locked ? "A payment has been received, so the split is locked." : "Adjust the deposit in 5% steps. Balance recalculates automatically."}</p>
        <div className="mt-8 flex justify-end">
          <Button className="w-[150px]" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
