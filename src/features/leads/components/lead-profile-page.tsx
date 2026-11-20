import { Link, useNavigate, useParams } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { BusinessClock } from "@/components/shared/business-clock"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { ApiError } from "@/services/api/client"
import { formatCurrency } from "@/utils/format"
import { useLead } from "../api/get-leads"
import { stageLabel } from "../types"

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="grid grid-cols-[8.5rem_1fr] gap-4 text-xs">
    <dt className="font-medium text-muted-foreground">{label}</dt>
    <dd>{value}</dd>
  </div>
)

export default function LeadProfilePage() {
  const { leadId } = useParams()
  const navigate = useNavigate()
  const [timezone, setTimezone] = useBusinessTimezone()
  const { data: lead, isLoading, error, refetch } = useLead(leadId)
  const notFound = error instanceof ApiError && error.status === 404

  return (
    <>
      <PageHeader title="Lead profile" description="Turn new conversations into your next job." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Button variant="secondary" className="w-[150px]" nativeButton={false} render={<Link to="/leads" />}>
          ← Pipeline
        </Button>
        <div className="ml-auto flex gap-3">
          <Button variant="secondary" className="w-[150px]" nativeButton={false} render={<Link to="/calendar" />}>
            Book appointment
          </Button>
          <Button className="w-[150px]" nativeButton={false} render={<Link to="/quotations" />}>
            Create quotation
          </Button>
        </div>
      </div>

      {error ? (
        <ErrorState
          title={notFound ? "We couldn’t find that lead" : "We couldn’t load this lead"}
          description={notFound ? "It may have been removed, or the link is wrong." : "Check your connection and try again."}
          details={error.message}
          onRetry={notFound ? () => navigate("/leads") : () => void refetch()}
        />
      ) : isLoading || !lead ? (
        <div className="space-y-6">
          <Skeleton className="h-28 w-full" />
          <div className="grid gap-6 lg:grid-cols-[1.83fr_1fr]">
            <Skeleton className="h-96" />
            <Skeleton className="h-96" />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <Card className="gap-0 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-[26px] leading-8 font-semibold tracking-tight">{lead.name}</h2>
                <p className="mt-3 text-xs text-muted-foreground">
                  {lead.email} · {lead.phone}
                </p>
              </div>
              <div className="flex flex-col items-start gap-3 lg:items-end">
                <div className="flex gap-3">
                  <Badge variant="success" className="h-[25px] text-[10px]">
                    {stageLabel(lead.stage)}
                  </Badge>
                  {lead.priority && (
                    <Badge variant="warning" className="h-[25px] text-[10px]">
                      High priority
                    </Badge>
                  )}
                </div>
                <p className="text-xs font-medium">
                  Owner: {lead.owner} · Estimated value: {lead.estimatedValue ? formatCurrency(lead.estimatedValue) : "TBD"}
                </p>
              </div>
            </div>
          </Card>

          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.83fr)_minmax(0,1fr)]">
            <div className="space-y-6">
              <Card className="gap-0 p-6">
                <h3 className="text-lg font-semibold">Every detail, before you arrive.</h3>
                <dl className="mt-5 space-y-3.5">
                  <Row label="Service" value={lead.service} />
                  <Row label="Address" value={lead.address} />
                  <Row label="Requirements" value={lead.requirements} />
                  <Row label="Customer notes" value={lead.customerNotes} />
                </dl>
                <h4 className="mt-6 text-[13px] font-semibold">Lead summary</h4>
                <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-4 rounded-xl bg-muted p-5 sm:grid-cols-4">
                  {[
                    ["Stage", stageLabel(lead.stage)],
                    ["Source", lead.meta.split(" · ")[0]],
                    ["Priority", lead.priority ? "High" : "Normal"],
                    ["Estimated value", lead.estimatedValue ? formatCurrency(lead.estimatedValue) : "To be quoted"],
                    ["Owner", lead.owner],
                    ["Preferred contact", "Phone or email"],
                    ["Status", lead.statusLabel],
                    ["Follow-up", lead.nextVisit ? "Visit scheduled" : "Book a visit"],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-[9px] font-semibold tracking-wide text-muted-foreground uppercase">{k}</dt>
                      <dd className="mt-1.5 text-xs font-medium">{v}</dd>
                    </div>
                  ))}
                </dl>
              </Card>

              <Card className="gap-0 p-6">
                <h3 className="text-[17px] font-semibold">Activity & communication</h3>
                <ol className="mt-3 space-y-0.5">
                  {lead.timeline.map((t, i) => (
                    <li key={i} className="grid grid-cols-[6.5rem_1fr] gap-4 rounded-lg px-2 py-3">
                      <span className="text-[10px] font-medium text-muted-foreground">{t.at}</span>
                      <span>
                        <span className="block text-xs font-medium">{t.title}</span>
                        {t.href && (
                          <Link to={t.href} className="mt-1 inline-block cursor-pointer text-[10px] text-success hover:underline">
                            View details →
                          </Link>
                        )}
                      </span>
                    </li>
                  ))}
                </ol>
              </Card>
            </div>

            <Card className="gap-0 p-6">
              <h3 className="text-lg font-semibold">Move the relationship forward</h3>
              {lead.nextVisit ? (
                <>
                  <Badge variant="success" className="mt-5 h-[25px] w-fit text-[10px] uppercase">
                    Next up · Property visit
                  </Badge>
                  <p className="mt-5 text-[17px] font-semibold">{lead.nextVisit.when}</p>
                  <p className="mt-3 text-xs leading-5 whitespace-pre-line text-muted-foreground">{lead.nextVisit.detail}</p>
                  <Button variant="secondary" className="mt-6 w-[170px]" nativeButton={false} render={<Link to="/calendar" />}>
                    Appointment details
                  </Button>
                </>
              ) : (
                <div className="mt-4">
                  <p className="text-xs text-muted-foreground">No visit scheduled yet. Book a property visit so the crew can scope the work.</p>
                  <Button variant="secondary" className="mt-4 w-[170px]" nativeButton={false} render={<Link to="/calendar" />}>
                    Book appointment
                  </Button>
                </div>
              )}

              <hr className="my-5 border-border" />
              <h4 className="text-sm font-semibold">Quotations & contracts</h4>
              {lead.draftQuoteId ? (
                <>
                  <p className="mt-3 text-xs leading-5 text-muted-foreground">
                    No quotation sent for this lead.
                    <br />
                    Draft {lead.draftQuoteId} is ready for your review.
                  </p>
                  <Button className="mt-5 w-[170px]" nativeButton={false} render={<Link to="/quotations" />}>
                    Review draft quote
                  </Button>
                </>
              ) : (
                <>
                  <p className="mt-3 text-xs text-muted-foreground">No quotation yet for this lead.</p>
                  <Button className="mt-5 w-[170px]" nativeButton={false} render={<Link to="/quotations" />}>
                    Create quotation
                  </Button>
                </>
              )}

              {lead.internalTask && (
                <>
                  <h4 className="mt-8 text-xs font-semibold">Internal task</h4>
                  <p className="mt-2 text-xs text-muted-foreground">{lead.internalTask}</p>
                </>
              )}
            </Card>
          </div>
        </div>
      )}
    </>
  )
}
