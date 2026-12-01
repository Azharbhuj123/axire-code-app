import { StarIcon } from "lucide-react"
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { toast } from "@/components/ui/toast"
import { Textarea } from "@/components/ui/textarea"
import { Dropdown } from "@/components/forms/dropdown"
import { BusinessClock } from "@/components/shared/business-clock"
import { Icon } from "@/components/shared/icon"
import { PageHeader } from "@/components/shared/page-header"
import { filledField } from "@/features/onboarding/field-styles"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { useQueueRequest } from "../api/get-reviews"
import { LeaveReviewDialog } from "./leave-review-dialog"
import { destinationOptions, timingOptions } from "../types"

const opts = (list: string[]) => list.map((v) => ({ value: v, label: v }))

/** Figma: Lifecycle confirmation — the last step of a finished job. */
export default function ReviewRequestPage() {
  const [leaving, setLeaving] = useState(false)
  const navigate = useNavigate()
  const [timezone, setTimezone] = useBusinessTimezone()
  const queue = useQueueRequest()
  const [destination, setDestination] = useState(destinationOptions[0])
  const [timing, setTiming] = useState(timingOptions[1])
  const [channel, setChannel] = useState("Email")
  const [note, setNote] = useState("We’d love to hear how the project went — it only takes a minute.")

  const submit = () =>
    queue.mutate(
      { customer: "Sarah Miller", job: "Roof replacement", channel, timing },
      { onSuccess: () => { toast.add({ title: "Review request queued.", description: "Demo only — no email is sent." }); navigate("/reviews?tab=requests") }, onError: (e) => toast.add({ title: "Couldn’t queue the request", description: e.message }) },
    )

  return (
    <>
      <PageHeader title="Reviews & feedback" description="Let great work speak for itself." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card className="gap-0 p-7">
          <Badge variant="success" className="h-[25px] w-fit text-[10px]">✓ CUSTOMER LIFECYCLE · DEMO</Badge>
          <h2 className="mt-6 text-[32px] leading-10 font-semibold tracking-tight">End on a thoughtful note.</h2>
          <p className="mt-3 max-w-xl text-[13px] leading-5 text-muted-foreground">Sarah’s roof replacement is complete and fully paid. A short, friendly request makes it easy for her to share how it went.</p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2"><span className="block text-[11px] font-semibold">Send to</span><p className={`${filledField} flex items-center rounded-lg px-3.5 text-xs`}>sarah.miller@example.com · Email demo</p></div>
            <div className="space-y-2"><label htmlFor="rr-channel" className="block text-[11px] font-semibold">Channel</label><Dropdown id="rr-channel" className={filledField} value={channel} onChange={setChannel} options={opts(["Email", "SMS", "Email + SMS"])} /></div>
            <div className="space-y-2"><label htmlFor="rr-time" className="block text-[11px] font-semibold">Timing</label><Dropdown id="rr-time" className={filledField} value={timing} onChange={setTiming} options={opts(timingOptions)} /></div>
            <div className="space-y-2 sm:col-span-2"><label htmlFor="rr-dest" className="block text-[11px] font-semibold">Destination</label><Dropdown id="rr-dest" className={filledField} value={destination} onChange={setDestination} options={opts(destinationOptions)} /></div>
            <div className="space-y-2 sm:col-span-2">
              <label htmlFor="rr-message" className="block text-[11px] font-semibold">Personal note</label>
              <Textarea id="rr-message" rows={3} className="rounded-lg border-transparent bg-muted text-xs" value={note} onChange={(e) => setNote(e.target.value)} />
              <p className="text-[11px] text-muted-foreground">{note.length}/280 · Shown in the email under the greeting.</p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button className="w-[170px]" disabled={queue.isPending || note.length > 280} onClick={submit}>{queue.isPending ? "Queuing…" : "Queue review request"}</Button>
            <Button variant="secondary" className="w-[150px]" nativeButton={false} render={<Link to="/leads/l-sarah" />}>Lead profile</Button>
          </div>
          <p className="mt-5 text-[11px] text-muted-foreground">Reviews are always written and published by your customers.</p>
        </Card>

        <div className="space-y-5">
          <Card className="gap-0 p-6">
            <h3 className="text-[17px] font-semibold">Email preview</h3>
            <div className="mt-4 rounded-xl bg-muted p-6">
              <StarIcon size={26} strokeWidth={1.5} className="fill-amber-400 text-amber-400" />
              <p className="mt-4 text-xl font-semibold">How did we do, Sarah?</p>
              <p className="mt-3 text-xs leading-5 text-muted-foreground">Thank you for choosing Evergreen Home Services.</p>
              {note.trim() && <p className="mt-2 text-xs leading-5">{note}</p>}
              <Button className="mt-5 w-[150px]" onClick={() => setLeaving(true)}>Leave a review</Button>
            </div>
            <p className="mt-4 text-[11px] text-muted-foreground">Goes to: {destination}</p>
          </Card>
          <Card className="gap-0 p-6">
            <h3 className="text-[17px] font-semibold">Job timeline</h3>
            <ol className="mt-4 space-y-3 text-xs">
              {["Quotation Q-1042 accepted", "Contract C-2042 signed", "Roof replacement completed", "Final payment received", "Review request ready"].map((t, i, all) => (
                <li key={t} className="flex items-center gap-3"><span className={`grid size-5 place-items-center rounded-full ${i < all.length - 1 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}><Icon name="check" size={11} /></span>{t}</li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
      <LeaveReviewDialog open={leaving} onOpenChange={setLeaving} />
    </>
  )
}
