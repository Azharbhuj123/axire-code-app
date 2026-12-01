import { StarIcon } from "lucide-react"
import { useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { cardTableHead, cardTablePanel } from "@/components/data-table/card-table-styles"
import { Dropdown } from "@/components/forms/dropdown"
import { pageTabBarClass, pageTabClass } from "@/components/layouts/page-tab-styles"
import { BusinessClock } from "@/components/shared/business-clock"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { cn } from "@/lib/utils"
import { useRespond, useReviewRequests, useReviews } from "../api/get-reviews"
import { reviewStatusLabels, type Review, type ReviewStatus } from "../types"
import { LeaveReviewDialog } from "./leave-review-dialog"
import { Stars } from "./stars"

const tabs = [
  { value: "overview", label: "Overview" },
  { value: "requests", label: "Requests" },
  { value: "feedback", label: "Feedback" },
  { value: "responses", label: "Responses" },
] as const
const tone: Record<ReviewStatus, "success" | "warning" | "neutral"> = { needs_response: "warning", response_drafted: "neutral", responded: "success" }
const when = (ymd: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(`${ymd}T12:00:00`))
const stamp = (iso: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(iso))

function Stat({ label, value, detail, loading }: { label: string; value: string; detail: string; loading: boolean }) {
  return (
    <Card className="gap-0 p-5">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      {loading ? <Skeleton className="mt-3 h-10 w-24" /> : <p className="mt-2 text-[32px] leading-10 font-semibold tracking-tight">{value}</p>}
      <p className="mt-2 text-[11px] font-medium text-success">{detail}</p>
    </Card>
  )
}

function ReviewRow({ r }: { r: Review }) {
  return (
    <li className="border-t border-border py-5 first:border-t-0 first:pt-0">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[15px] font-semibold">{r.customer}</p>
          <p className="mt-1 text-[11px] text-muted-foreground">{r.source} · {when(r.date)}</p>
        </div>
        <Stars rating={r.rating} />
      </div>
      <p className="mt-3 max-w-xl text-[13px] leading-5">“{r.text}”</p>
      <Badge variant={tone[r.status]} className="mt-3 h-[25px] text-[10px]">{reviewStatusLabels[r.status]}</Badge>
    </li>
  )
}

function ResponseCard({ r }: { r: Review }) {
  const respond = useRespond()
  const [text, setText] = useState(r.response)
  const run = (send: boolean) => respond.mutate({ id: r.id, response: text, send }, { onSuccess: () => toast.add({ title: send ? `Response sent to ${r.customer}.` : "Draft saved.", description: send ? "Demo only — nothing is published." : undefined }), onError: (e) => toast.add({ title: "Couldn’t save the response", description: e.message }) })
  return (
    <Card className="gap-0 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold">{r.customer} · <span className="font-normal text-muted-foreground">{r.source}</span></p>
        <Stars rating={r.rating} size={14} />
      </div>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">“{r.text}”</p>
      {r.status === "responded" ? (
        <div className="mt-4 rounded-xl bg-muted p-4 text-xs leading-5"><p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Your response</p><p className="mt-1.5">{r.response}</p></div>
      ) : (
        <>
          <label htmlFor={`resp-${r.id}`} className="mt-4 block text-[11px] font-semibold">Your response</label>
          <Textarea id={`resp-${r.id}`} rows={3} className="mt-2 rounded-lg border-transparent bg-muted text-xs" placeholder={`Thank ${r.customer.split(" ")[0]} for the feedback…`} value={text} onChange={(e) => setText(e.target.value)} />
          <div className="mt-3 flex gap-3">
            <Button variant="secondary" size="sm" disabled={respond.isPending} onClick={() => run(false)}>Save draft</Button>
            <Button size="sm" disabled={respond.isPending} onClick={() => run(true)}>Send response</Button>
          </div>
        </>
      )}
    </Card>
  )
}

export default function ReviewsPage() {
  const [leaving, setLeaving] = useState(false)
  const [timezone, setTimezone] = useBusinessTimezone()
  const [params, setParams] = useSearchParams()
  const tab = params.get("tab") ?? "overview"
  const stars = params.get("rating") ?? "all"
  const { data: reviews, isLoading, error, refetch } = useReviews()
  const { data: requests } = useReviewRequests()
  const list = reviews ?? []
  const avg = list.length ? (list.reduce((n, r) => n + r.rating, 0) / list.length).toFixed(1) : "—"
  const satisfied = list.length ? Math.round((list.filter((r) => r.rating >= 4).length / list.length) * 100) : 0
  const google = list.filter((r) => r.source === "Google").length
  const facebook = list.filter((r) => r.source === "Facebook").length
  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "" || v === "all") next.delete(k)
      else next.set(k, v)
    }
    setParams(next, { replace: true })
  }

  return (
    <>
      <PageHeader title="Reviews & feedback" description="Let great work speak for itself." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <nav aria-label="Review views" className={pageTabBarClass}>
        {tabs.map((t) => (
          <button key={t.value} type="button" aria-current={tab === t.value ? "page" : undefined} className={pageTabClass(tab === t.value)} onClick={() => set({ tab: t.value === "overview" ? null : t.value })}>{t.label}</button>
        ))}
      </nav>

      {error ? (
        <ErrorState title="We couldn’t load reviews" description="Check your connection and try again." details={error.message} onRetry={() => void refetch()} />
      ) : (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat loading={isLoading} label="Average rating" value={avg} detail={`From ${list.length} customer reviews`} />
            <Stat loading={isLoading} label="Satisfied customers" value={`${satisfied}%`} detail="4 stars or higher" />
            <Stat loading={isLoading} label="Requests this month" value={String(requests?.length ?? 0)} detail={`${requests?.filter((q) => q.status === "sent").length ?? 0} delivered · ${requests?.filter((q) => q.status === "queued").length ?? 0} scheduled`} />
            <Stat loading={isLoading} label="New reviews" value={String(list.length)} detail={`${google} Google · ${facebook} Facebook`} />
          </div>

          {isLoading ? (
            <Skeleton className="h-96" />
          ) : tab === "overview" ? (
            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
              <Card className="gap-0 p-6">
                <h3 className="text-lg font-semibold">Great work. Real feedback.</h3>
                <p className="mt-1 mb-5 text-xs text-muted-foreground">Recent customer reviews</p>
                <ul>{list.slice(0, 4).map((r) => <ReviewRow key={r.id} r={r} />)}</ul>
                <Button variant="secondary" size="sm" className="mt-5 w-fit" onClick={() => set({ tab: "feedback" })}>See all feedback</Button>
              </Card>
              <Card className="gap-0 p-6">
                <h3 className="text-lg font-semibold">A thoughtful follow-through</h3>
                <p className="mt-1 text-xs text-muted-foreground">Customer review request · Email preview</p>
                <div className="mt-5 rounded-xl bg-muted p-6">
                  <StarIcon size={26} strokeWidth={1.5} className="fill-amber-400 text-amber-400" />
                  <p className="mt-5 text-xl font-semibold">How did we do, Sarah?</p>
                  <p className="mt-3 text-xs leading-5 text-muted-foreground">Thank you for choosing Evergreen Home Services. Your feedback helps us keep doing great work.</p>
                  <Button className="mt-5 w-[150px]" onClick={() => setLeaving(true)}>Leave a review</Button>
                </div>
                <p className="mt-5 text-[13px] font-semibold">Customer chooses where to review</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Badge variant="neutral" className="h-[25px] text-[10px]">Google · Not connected</Badge>
                  <Badge variant="neutral" className="h-[25px] text-[10px]">Facebook · Not connected</Badge>
                </div>
                <div className="mt-5 flex items-end justify-between gap-4">
                  <p className="text-[11px] leading-4 text-muted-foreground">Reviews are always written and published<br />by your customers.</p>
                  <Button className="w-[150px] shrink-0" nativeButton={false} render={<Link to="/reviews/request" />}>Request review</Button>
                </div>
              </Card>
            </div>
          ) : tab === "requests" ? (
            !requests || requests.length === 0 ? (
              <EmptyState title="No requests yet" description="Review requests you queue appear here." />
            ) : (
              <div className={cn("overflow-x-auto", cardTablePanel)}>
                <table className="w-full min-w-[640px] text-left text-xs">
                  <thead className={cardTableHead}><tr>{["Customer", "Job", "Channel", "Timing", "Status"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
                  <tbody>
                    {requests.map((q) => (
                      <tr key={q.id}><td className="font-semibold">{q.customer}</td><td>{q.job}</td><td>{q.channel}</td><td>{q.timing}<span className="block text-[10px] text-muted-foreground">{stamp(q.at)}</span></td><td><Badge variant={q.status === "sent" ? "success" : "warning"} className="h-[22px] text-[10px] capitalize">{q.status}</Badge></td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : tab === "feedback" ? (
            <Card className="gap-0 p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-semibold">All feedback</h3>
                <div className="w-[160px]"><Dropdown aria-label="Filter by rating" value={stars} onChange={(v) => set({ rating: v })} options={[{ value: "all", label: "All ratings" }, ...[5, 4, 3, 2, 1].map((n) => ({ value: String(n), label: `${n} stars` }))]} /></div>
              </div>
              <ul>{list.filter((r) => stars === "all" || r.rating === Number(stars)).map((r) => <ReviewRow key={r.id} r={r} />)}</ul>
              {list.filter((r) => stars === "all" || r.rating === Number(stars)).length === 0 && <EmptyState title="No reviews with that rating" description="Try another filter." />}
            </Card>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {list.map((r) => <ResponseCard key={`${r.id}-${r.status}`} r={r} />)}
            </div>
          )}
        </div>
      )}
      <LeaveReviewDialog open={leaving} onOpenChange={setLeaving} />
    </>
  )
}
