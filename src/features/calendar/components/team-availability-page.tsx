import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { cardTablePanel } from "@/components/data-table/card-table-styles"
import { Skeleton } from "@/components/ui/skeleton"
import { BusinessClock } from "@/components/shared/business-clock"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { useTeam } from "../api/get-calendar"
import { CalendarTabs } from "./calendar-tabs"

const heads = ["Team member", "Mon–Fri hours", "Saturday", "Capacity", "Status"]

export default function TeamAvailabilityPage() {
  const [timezone, setTimezone] = useBusinessTimezone()
  const { data, isLoading, error, refetch } = useTeam()
  return (
    <>
      <PageHeader title="Team availability" description="A clear view of the day ahead." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <CalendarTabs active="/calendar/team" />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Button variant="secondary" className="w-[150px]" nativeButton={false} render={<Link to="/calendar" />}>
          ← Calendar
        </Button>
        <Button className="ml-auto w-[150px]" nativeButton={false} render={<Link to="/calendar/appointments" />}>
          View details
        </Button>
      </div>

      <div className="rounded-2xl bg-inverse px-6 py-6 text-inverse-foreground">
        <h2 className="text-[26px] leading-8 font-semibold">Team availability</h2>
        <p className="mt-3 text-xs">Evergreen Home Services · Sample operational data · No external actions are performed</p>
      </div>

      <div className={"overflow-x-auto "+cardTablePanel + " mt-5"}>
        {error ? (
          <ErrorState title="We couldn’t load the team" description="Check your connection and try again." details={error.message} onRetry={() => void refetch()} />
        ) : (
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead>
              <tr className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                {heads.map((h) => (
                  <th key={h} className="font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading
                ? [0, 1, 2, 3].map((i) => (
                    <tr key={i}>
                      <td colSpan={5} className="p-3">
                        <Skeleton className="h-8" />
                      </td>
                    </tr>
                  ))
                : data?.map((t) => (
                    <tr key={t.id}>
                      <td className="font-semibold">{t.name}</td>
                      <td>{t.weekdayHours}</td>
                      <td>{t.saturdayHours}</td>
                      <td>{t.capacity}</td>
                      <td className="text-success">{t.status}</td>
                    </tr>
                  ))}
            </tbody>
          </table>
        )}
      </div>
      <p className="mt-5 text-[11px] text-muted-foreground">Demo data · Actions preview the linked workflow without changing external systems.</p>
    </>
  )
}
