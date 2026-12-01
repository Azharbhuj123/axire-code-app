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
import { Icon, type IconName } from "@/components/shared/icon"
import { PageHeader } from "@/components/shared/page-header"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { ApiError } from "@/services/api/client"
import { useAppointment, useUpdateAppointment } from "../api/get-calendar"
import { fmtMedium, fmtRange, tzAbbreviation } from "../dates"
import { kindLabels } from "../types"
import { BookAppointmentDialog } from "./book-appointment-dialog"
import { CalendarTabs } from "./calendar-tabs"

const Detail = ({ label, value }: { label: string; value: string }) => (
  <div>
    <dt className="text-[9px] font-semibold tracking-wide text-muted-foreground uppercase">{label}</dt>
    <dd className="mt-1.5 text-[13px]">{value || "—"}</dd>
  </div>
)

const Step = ({ icon, title, detail }: { icon: IconName; title: string; detail: string }) => (
  <li className="flex gap-3">
    <Icon name={icon} size={20} className="mt-0.5 shrink-0 text-muted-foreground" />
    <div>
      <p className="text-[13px] font-semibold">{title}</p>
      <p className="mt-1 text-[11px] text-muted-foreground">{detail}</p>
    </div>
  </li>
)

export default function AppointmentDetailPage() {
  const { appointmentId } = useParams()
  const navigate = useNavigate()
  const [timezone, setTimezone] = useBusinessTimezone()
  const { data: a, isLoading, error, refetch } = useAppointment(appointmentId)
  const update = useUpdateAppointment()
  const [rescheduling, setRescheduling] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const notFound = error instanceof ApiError && error.status === 404
  const cancelled = a?.status === "cancelled"

  const cancel = () =>
    update.mutate(
      { id: a!.id, patch: { status: "cancelled" } },
      { onSuccess: () => toast.add({ title: "Appointment cancelled." }), onError: (e) => toast.add({ title: "Couldn’t cancel", description: e.message }) },
    )

  return (
    <>
      <PageHeader title="Appointment detail" description="A clear view of the day ahead." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <CalendarTabs active="/calendar" />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Button variant="secondary" className="w-full sm:w-[150px]" nativeButton={false} render={<Link to="/calendar" />}>
          ← Calendar
        </Button>
        {a && (
          <div className="grid w-full grid-cols-2 gap-3 sm:ml-auto sm:flex sm:w-auto">
            <Button variant="secondary" className="sm:w-[150px]" disabled={cancelled} onClick={() => setRescheduling(true)}>
              Reschedule
            </Button>
            <Button variant="secondary" className="sm:w-[170px]" disabled={cancelled} onClick={() => setConfirmCancel(true)}>
              Cancel appointment
            </Button>
          </div>
        )}
      </div>

      {error ? (
        <ErrorState
          title={notFound ? "We couldn’t find that appointment" : "We couldn’t load this appointment"}
          description={notFound ? "It may have been removed, or the link is wrong." : "Check your connection and try again."}
          details={error.message}
          onRetry={notFound ? () => navigate("/calendar") : () => void refetch()}
        />
      ) : isLoading || !a ? (
        <div className="grid gap-5 lg:grid-cols-[1.83fr_1fr]">
          <Skeleton className="h-[560px]" />
          <Skeleton className="h-[560px]" />
        </div>
      ) : (
        <div className="grid items-stretch gap-5 xl:grid-cols-[minmax(0,1.83fr)_minmax(0,1fr)]">
          <Card className="gap-0 p-6">
            <Badge variant={cancelled ? "neutral" : "success"} className="h-[25px] w-fit text-[10px]">
              {cancelled ? "Cancelled" : a.status === "pending" ? "Pending" : "✓ Confirmed · Demo booking"}
            </Badge>
            <h2 className="mt-6 text-[27px] leading-9 font-semibold tracking-tight">A visit that moves the job forward.</h2>
            <p className="mt-3 text-xl font-semibold">
              {a.customerName} · {a.title}
            </p>
            <dl className="mt-7 grid gap-x-8 gap-y-5 sm:grid-cols-2">
              <Detail label="When" value={`${fmtMedium(a.date)} · ${fmtRange(a.startMinutes, a.endMinutes)} ${tzAbbreviation(timezone)}`} />
              <Detail label="Where" value={a.kind === "visit" ? a.address : a.kind === "virtual" ? "Google Meet · link pending connection" : a.kind === "phone" ? "Phone call" : "Internal"} />
              <Detail label="Appointment type" value={a.kind === "visit" ? "Physical property visit" : kindLabels[a.kind]} />
              <Detail label="Assigned owner" value={a.ownerName} />
              <Detail label="Customer contact" value={[a.phone, a.email].filter(Boolean).join(" · ")} />
              <Detail label="Visit notes" value={a.notes} />
            </dl>
            <Button className="mt-8 w-[170px]" nativeButton={false} render={<Link to="/quotations" />}>
              Create quotation
            </Button>
          </Card>

          <Card className="gap-0 p-6">
            <h3 className="text-xl font-semibold">Everyone, on the same page.</h3>
            <ul className="mt-7 space-y-6">
              <Step icon="check" title="Customer confirmation" detail="Prepared · Email + SMS demo" />
              <Step icon="check" title="Owner notification" detail={`Prepared · ${a.ownerName}`} />
              <Step icon="check" title="Reminder" detail="24 hours + 1 hour before" />
              <Step icon="link" title="Calendar synchronization" detail="Not connected · Local demo booking" />
            </ul>
            <div className="mt-auto pt-8">
              <p className="text-xs leading-5 text-muted-foreground">
                No real messages are sent.
                <br />
                No external calendar event is created.
              </p>
              <Button variant="secondary" className="mt-5 w-[170px]" nativeButton={false} render={<Link to={a.customerId ? `/customers/${a.customerId}` : "/customers"} />}>
                Open customer record
              </Button>
            </div>
          </Card>
        </div>
      )}

      {a && <BookAppointmentDialog open={rescheduling} onOpenChange={setRescheduling} timezone={timezone} appointment={a} />}
      <ConfirmDialog open={confirmCancel} onOpenChange={setConfirmCancel} title="Cancel this appointment?" description="The slot is freed up. No message is sent to the customer in this demo." confirmLabel="Cancel appointment" onConfirm={cancel} />
    </>
  )
}
