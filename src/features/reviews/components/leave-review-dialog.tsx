import { StarIcon } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { Icon } from "@/components/shared/icon"
import { cn } from "@/lib/utils"
import { useAddReview } from "../api/get-reviews"
import type { ReviewSource } from "../types"

const sources: ReviewSource[] = ["Google", "Facebook", "Direct feedback"]
const hints = ["", "Poor", "Fair", "Good", "Very good", "Excellent"]

/** The customer's side of the request: pick a rating, write a few words, choose where it goes. Demo only — nothing is published. */
export function LeaveReviewDialog({ open, onOpenChange, customer = "Sarah Miller" }: { open: boolean; onOpenChange: (o: boolean) => void; customer?: string }) {
  const add = useAddReview()
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [text, setText] = useState("")
  const [source, setSource] = useState<ReviewSource>("Direct feedback")
  const [error, setError] = useState<string | null>(null)
  const shown = hover || rating

  const submit = () => {
    if (!rating) return setError("Tap a star to rate your experience.")
    if (text.trim().length < 5) return setError("Write a sentence or two about your experience.")
    add.mutate(
      { customer, source, rating, text },
      {
        onSuccess: () => { toast.add({ title: "Thanks for the feedback!", description: `Recorded as ${rating} stars on ${source}. Demo only — nothing is published.` }); onOpenChange(false); setRating(0); setText(""); setError(null) },
        onError: (e) => setError(e.message),
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="gap-0 rounded-2xl p-8 sm:max-w-[520px]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <DialogTitle className="text-2xl leading-8 font-semibold tracking-tight">How did we do, {customer.split(" ")[0]}?</DialogTitle>
            <DialogDescription className="mt-1 text-xs text-muted-foreground">Customer view · Simulation</DialogDescription>
          </div>
          <button type="button" aria-label="Close" onClick={() => onOpenChange(false)} className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"><Icon name="close" size={20} /></button>
        </div>
        <div role="radiogroup" aria-label="Rating" className="mt-6 flex items-center gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} stars`} onMouseEnter={() => setHover(n)} onClick={() => { setRating(n); setError(null) }} className="cursor-pointer rounded-md p-1 outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <StarIcon size={32} strokeWidth={1.5} className={cn("transition-colors", n <= shown ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40")} />
            </button>
          ))}
          <span className="ml-3 text-xs font-medium text-muted-foreground">{hints[shown]}</span>
        </div>
        <div className="mt-5 space-y-2">
          <label htmlFor="lr-text" className="block text-[11px] font-semibold">Tell us about it</label>
          <Textarea id="lr-text" rows={4} className="rounded-lg border-transparent bg-muted text-xs" placeholder="What went well? What could be better?" value={text} onChange={(e) => { setText(e.target.value); setError(null) }} />
        </div>
        <div className="mt-5">
          <p className="text-[11px] font-semibold">Where should this go?</p>
          <div role="radiogroup" aria-label="Destination" className="mt-2 flex flex-wrap gap-2">
            {sources.map((s) => (
              <button key={s} type="button" role="radio" aria-checked={source === s} onClick={() => setSource(s)} className={cn("h-9 cursor-pointer rounded-lg px-3.5 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring", source === s ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/70")}>{s}</button>
            ))}
          </div>
        </div>
        {error && <p role="alert" className="mt-4 text-xs text-destructive">{error}</p>}
        <div className="mt-7 flex justify-end gap-3">
          <Button variant="secondary" className="w-[120px]" onClick={() => onOpenChange(false)}>Not now</Button>
          <Button className="w-[160px]" disabled={add.isPending} onClick={submit}>{add.isPending ? "Sending…" : "Submit review"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
