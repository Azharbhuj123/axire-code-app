import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { BusinessClock } from "@/components/shared/business-clock"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { ErrorState } from "@/components/shared/error-state"
import { Icon } from "@/components/shared/icon"
import { PageHeader } from "@/components/shared/page-header"
import { useInvoice } from "@/features/invoices/api/get-invoices"
import { balanceOf, milestones } from "@/features/invoices/types"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { cn } from "@/lib/utils"
import { ApiError } from "@/services/api/client"
import { formatCurrency } from "@/utils/format"
import { useJob, useSetJobStatus, useToggleTask } from "../api/get-jobs"
import { dateRange, jobStatusLabels, progressOf } from "../types"

function Related({ label, value, to }: { label: string; value: string; to: string }) {
  return (
    <Link to={to} className="flex cursor-pointer items-center justify-between gap-3 rounded-xl px-4 py-3.5 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
      <span>
        <span className="block text-[10px] text-muted-foreground">{label}</span>
        <span className="mt-1.5 block text-[13px] font-semibold">{value}</span>
      </span>
      <Icon name="chevron" size={14} />
    </Link>
  )
}

export default function JobDetailPage() {
  const { jobId } = useParams()
  const navigate = useNavigate()
  const [timezone, setTimezone] = useBusinessTimezone()
  const { data: job, isLoading, error, refetch } = useJob(jobId)
  const { data: invoice } = useInvoice(job?.invoiceId ?? undefined)
  const toggle = useToggleTask()
  const setStatus = useSetJobStatus()
  const [confirming, setConfirming] = useState(false)
  const notFound = error instanceof ApiError && error.status === 404

  const completed = job?.status === "completed"
  const doneCount = job?.tasks.filter((t) => t.done).length ?? 0
  const deposit = invoice && milestones(invoice).find((m) => m.kind === "deposit")
  const payment = !invoice ? job?.note || "No invoice yet" : balanceOf(invoice) <= 0 ? "Paid in full" : completed ? `Balance due: ${formatCurrency(balanceOf(invoice))}` : deposit?.payment ? `Deposit received: ${formatCurrency(deposit.amount)}` : `Deposit due: ${formatCurrency(deposit?.amount ?? 0)}`

  const complete = () =>
    setStatus.mutate({ jobId: job!.id, status: "completed" }, { onSuccess: () => toast.add({ title: `${job!.number} completed.`, description: "Collect the final payment to close it out." }), onError: (e) => toast.add({ title: "Couldn’t complete the job", description: e.message }) })

  return (
    <>
      <PageHeader title="Jobs & projects" description="From approved to beautifully done." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Button variant="secondary" className="w-[170px]" nativeButton={false} render={<Link to="/jobs" />}>← Jobs & projects</Button>
        {job && (completed ? (
          <Button className="ml-auto w-[150px]" nativeButton={false} render={<Link to={job.invoiceId ? `/invoices/${job.invoiceId}` : "/invoices"} />}>Final payment</Button>
        ) : (
          <Button className="ml-auto w-[150px]" disabled={setStatus.isPending || job.status === "cancelled"} onClick={() => setConfirming(true)}>Complete job</Button>
        ))}
      </div>

      {error ? (
        <ErrorState title={notFound ? "We couldn’t find that job" : "We couldn’t load this job"} description={notFound ? "It may have been removed, or the link is wrong." : "Check your connection and try again."} details={error.message} onRetry={notFound ? () => navigate("/jobs") : () => void refetch()} />
      ) : isLoading || !job ? (
        <div className="space-y-5"><Skeleton className="h-32" /><Skeleton className="h-96" /></div>
      ) : (
        <div className="space-y-5">
          <Card className="flex-row flex-wrap items-start justify-between gap-4 p-6">
            <div>
              <h2 className="text-[26px] leading-8 font-semibold tracking-tight">{job.customerName} · {job.project}</h2>
              <p className="mt-3 text-xs text-muted-foreground">{job.address} · {job.number}</p>
            </div>
            <div className="flex flex-col items-start gap-3 sm:items-end">
              <Badge variant={completed ? "success" : "warning"} className="h-[25px] text-[10px]">
                {completed ? "✓ Completed" : job.status === "scheduled" && deposit?.payment ? "Scheduled · Deposit paid" : jobStatusLabels[job.status]}
              </Badge>
              <p className="text-xs font-medium">{dateRange(job.startDate, job.endDate)}</p>
            </div>
          </Card>

          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.83fr)_minmax(0,1fr)]">
            <Card className="gap-0 p-6">
              <h3 className="text-[22px] leading-7 font-semibold tracking-tight">{completed ? "A job well done." : "Everything your crew needs."}</h3>
              <p className="mt-3 text-xs text-muted-foreground">
                {[job.quoteNumber && `Approved ${job.quoteNumber}`, job.contractNumber && `Signed ${job.contractNumber}`, invoice && `Deposit ${formatCurrency(deposit?.amount ?? 0)}`].filter(Boolean).join(" · ") || "Plan the work, then mark each milestone as it’s done."}
              </p>
              <ul className="mt-6 space-y-3">
                {job.tasks.map((t) => (
                  <li key={t.id}>
                    <button
                      type="button"
                      disabled={completed || toggle.isPending}
                      aria-pressed={t.done}
                      onClick={() => toggle.mutate({ jobId: job.id, taskId: t.id }, { onError: (e) => toast.add({ title: "Couldn’t update the task", description: e.message }) })}
                      className={cn("flex h-14 w-full items-center gap-4 rounded-xl bg-muted px-4 text-left text-[13px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring", !completed && "cursor-pointer hover:bg-muted/70")}
                    >
                      <Icon name={t.done ? "check" : "grid"} size={20} className={t.done ? "text-success" : "text-muted-foreground"} />
                      <span className={t.done && !completed ? "text-muted-foreground line-through" : ""}>{t.title}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Job progress" aria-valuenow={progressOf(job)} aria-valuemin={0} aria-valuemax={100}><div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${progressOf(job)}%` }} /></div>
                <p className="mt-3 text-[11px] text-muted-foreground">{completed ? "All milestones completed · Owner approval recorded" : `${doneCount} of ${job.tasks.length} milestones complete · Progress update`}</p>
              </div>
            </Card>

            <Card className="gap-0 p-6">
              <h3 className="text-[19px] font-semibold">One connected job record</h3>
              <div className="mt-5 -mx-2 space-y-1">
                <Related label="Customer" value={job.customerName} to={job.customerId ? `/customers/${job.customerId}` : "/customers"} />
                <Related label="Approved quotation" value={job.quoteNumber ? `${job.quoteNumber} · ${formatCurrency(job.value)}` : "None yet"} to="/quotations" />
                <Related label="Signed agreement" value={job.contractNumber ? `${job.contractNumber} · Signed` : "Not created"} to={job.contractNumber ? `/contracts?contract=${job.contractNumber.toLowerCase()}` : "/contracts"} />
                <Related label="Payment status" value={payment} to={job.invoiceId ? `/invoices/${job.invoiceId}` : "/invoices"} />
                <Related label="Assigned team" value={job.team.join(" · ")} to="/calendar/team" />
              </div>
            </Card>
          </div>
        </div>
      )}
      <ConfirmDialog open={confirming} onOpenChange={setConfirming} title="Complete this job?" description="Every milestone is marked done and the job moves to Completed." confirmLabel="Complete job" onConfirm={complete} />
    </>
  )
}
