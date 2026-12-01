import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cardTablePanel } from "@/components/data-table/card-table-styles"
import { Skeleton } from "@/components/ui/skeleton"
import { Dropdown } from "@/components/forms/dropdown"
import { BusinessClock } from "@/components/shared/business-clock"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { useAppointments } from "../api/get-calendar"
import { addDays, fmtRange, fmtShort, todayIn } from "../dates"
import { kindLabels } from "../types"
import { BookAppointmentDialog } from "./book-appointment-dialog"
import { CalendarTabs } from "./calendar-tabs"

const filters = [
  { value: "upcoming", label: "Upcoming" },
  { value: "past", label: "Past 30 days" },
  { value: "cancelled", label: "Cancelled" },
]

export default function AppointmentsPage() {
  const navigate = useNavigate()
  const [timezone, setTimezone] = useBusinessTimezone()
  const today = todayIn(timezone)
  const [filter, setFilter] = useState("upcoming")
  const [booking, setBooking] = useState(false)
  const { data, isLoading, error, refetch } = useAppointments(addDays(today, -30), addDays(today, 60))

  const rows = useMemo(() => {
    const all = data ?? []
    const list = filter === "cancelled" ? all.filter((a) => a.status === "cancelled") : filter === "past" ? all.filter((a) => a.status !== "cancelled" && a.date < today) : all.filter((a) => a.status !== "cancelled" && a.date >= today)
    return filter === "past" ? [...list].reverse() : list
  }, [data, filter, today])

  return (
    <>
      <PageHeader title="Appointments" description="A clear view of the day ahead." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <CalendarTabs active="/calendar/appointments" />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="w-[190px]">
          <Dropdown aria-label="Show appointments" value={filter} onChange={setFilter} options={filters} />
        </div>
        <Button className="ml-auto w-[160px]" onClick={() => setBooking(true)}>
          New appointment
        </Button>
      </div>

      {error ? (
        <ErrorState title="We couldn’t load appointments" description="Check your connection and try again." details={error.message} onRetry={() => void refetch()} />
      ) : isLoading ? (
        <Skeleton className="h-72" />
      ) : rows.length === 0 ? (
        <EmptyState title="No appointments here" description="Book one, or try another filter." />
      ) : (
        <div className={"overflow-x-auto "+cardTablePanel}>
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead>
              <tr className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                {["Date & time", "Customer", "Type", "Owner", "Status"].map((h) => (
                  <th key={h} className="font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr
                  key={a.id}
                  tabIndex={0}
                  onClick={() => navigate(`/calendar/appointments/${a.id}`)}
                  onKeyDown={(e) => e.key === "Enter" && navigate(`/calendar/appointments/${a.id}`)}
                  className="cursor-pointer outline-none [&:hover>td]:bg-accent/60 focus-visible:[&>td]:bg-accent/60"
                >
                  <td>
                    <p className="font-semibold">{fmtShort(a.date)}</p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">{fmtRange(a.startMinutes, a.endMinutes)}</p>
                  </td>
                  <td>
                    <p className="font-semibold">{a.customerName}</p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">{a.title}</p>
                  </td>
                  <td>{kindLabels[a.kind]}</td>
                  <td>{a.ownerName}</td>
                  <td>
                    <Badge variant={a.status === "confirmed" ? "success" : a.status === "pending" ? "warning" : "neutral"} className="h-[22px] text-[10px] capitalize">
                      {a.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <BookAppointmentDialog open={booking} onOpenChange={setBooking} timezone={timezone} defaults={{ date: today }} />
    </>
  )
}
