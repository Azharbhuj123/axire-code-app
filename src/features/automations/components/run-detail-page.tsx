import { Link, useNavigate, useParams } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { BusinessClock } from "@/components/shared/business-clock"
import { ErrorState } from "@/components/shared/error-state"
import { Icon } from "@/components/shared/icon"
import { PageHeader } from "@/components/shared/page-header"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { ApiError } from "@/services/api/client"
import { useRun } from "../api/get-automations"

export default function RunDetailPage() {
  const { runId } = useParams()
  const navigate = useNavigate()
  const [timezone, setTimezone] = useBusinessTimezone()
  const { data: run, isLoading, error, refetch } = useRun(runId)
  const done = run?.log.filter((l) => l.ok).length ?? 0
  const notFound = error instanceof ApiError && error.status === 404
  return (
    <>
      <PageHeader title="Automations" description="Less admin. More momentum." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <div className="mb-5">
        <Button variant="secondary" className="w-[200px]" nativeButton={false} render={<Link to="/automations?tab=runs" />}>← Back to Run history</Button>
      </div>
      {error ? (
        <ErrorState title={notFound ? "We couldn’t find that run" : "We couldn’t load this run"} description={notFound ? "It may have been removed, or the link is wrong." : "Check your connection and try again."} details={error.message} onRetry={notFound ? () => navigate("/automations?tab=runs") : () => void refetch()} />
      ) : isLoading || !run ? (
        <Skeleton className="h-96" />
      ) : (
        <div className="space-y-5">
          <Card className="gap-0 p-6">
            <div className="flex flex-wrap items-center gap-4">
              <h2 className="text-[28px] leading-9 font-semibold tracking-tight">Workflow run · {run.workflowName}</h2>
              <Badge variant={run.status === "success" ? "success" : "destructive"} className="h-[25px] text-[10px]">{run.status === "success" ? "Completed" : "Failed"}</Badge>
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 rounded-xl bg-muted p-5 sm:grid-cols-4">
              {[
                ["Started", new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(run.at))],
                ["Steps completed", `${done} of ${run.log.length}`],
                ["Duration", `${(run.log.length * 0.6).toFixed(1)} seconds`],
                ["Mode", "Demo · no external delivery"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[9px] font-semibold tracking-wide text-muted-foreground uppercase">{k}</dt>
                  <dd className="mt-1.5 text-xs font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <Card className="gap-0 p-6">
              <h3 className="text-[17px] font-semibold">Step log</h3>
              <ol className="mt-5">
                {run.log.map((l, i) => (
                  <li key={i} className="relative flex gap-4 pb-6 last:pb-0">
                    {i < run.log.length - 1 && <span aria-hidden className="absolute top-7 bottom-0 left-3 w-px bg-border" />}
                    <span className={`relative grid size-6 shrink-0 place-items-center rounded-full ${l.ok ? "bg-primary text-primary-foreground" : "bg-destructive-muted text-destructive"}`}><Icon name={l.ok ? "check" : "close"} size={13} /></span>
                    <span>
                      <span className={`block text-[13px] font-medium ${l.ok ? "" : "text-destructive"}`}>{l.text}</span>
                      <span className="mt-0.5 block text-[10px] text-muted-foreground">+{(i * 0.6).toFixed(1)}s · {l.ok ? "Succeeded" : "Failed"}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </Card>

            <Card className="gap-0 p-6">
              <h3 className="text-[17px] font-semibold">What happened</h3>
              <p className="mt-3 text-xs leading-5 text-muted-foreground">
                {run.status === "success" ? "Every step finished. The customer would receive the message and your team would see the follow-up task." : "A step failed, so the remaining steps were skipped. Fix the issue and run the workflow again."}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button className="w-[170px]" nativeButton={false} render={<Link to="/automations?tab=runs" />}>Back to Run history</Button>
                <Button variant="secondary" className="w-[150px]" nativeButton={false} render={<Link to={`/automations?workflow=${run.workflowId}`} />}>Open workflow</Button>
              </div>
              <p className="mt-6 text-[11px] text-muted-foreground">Sample data · No external delivery or download takes place.</p>
            </Card>
          </div>
        </div>
      )}
    </>
  )
}
