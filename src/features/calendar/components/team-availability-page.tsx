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
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="text-[26px] leading-8 font-semibold">Team availability</h2>
            <p className="mt-3 text-xs text-inverse-foreground/80">Evergreen Home Services · Sample operational data · No external actions are performed</p>
          </div>
          <dl className="flex flex-wrap gap-x-10 gap-y-3">
            {[
              ["Team members", String(data?.length ?? 0)],
              ["Available now", String(data?.filter((t) => t.status === "Available").length ?? 0)],
              ["On site", String(data?.filter((t) => t.status === "On site").length ?? 0)],
              ["Near capacity", String(data?.filter((t) => t.status === "Limited").length ?? 0)],
            ].map(([k, v]) => (
              <div key={k}>
                <dd className="text-2xl leading-7 font-semibold tabular-nums">{v}</dd>
                <dt className="mt-1 text-[10px] text-inverse-foreground/70">{k}</dt>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className={"mt-5 overflow-x-auto " + cardTablePanel}>
        {error ? (
          <ErrorState title="We couldn’t load the team" description="Check your connection and try again." details={error.message} onRetry={() => void refetch()} />
        ) : (
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead>
              <tr className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">
                {heads.map((h) => (
                  <th key={h} className="font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading
                ? [0, 1, 2, 3].map((i) => (
                    <tr key={i}><td colSpan={5} className="p-3"><Skeleton className="h-8" /></td></tr>
                  ))
                : data?.map((t) => {
                    const m = /(\d+) of (\d+)/.exec(t.capacity)
                    const pct = m ? Math.round((Number(m[1]) / Number(m[2])) * 100) : null
                    const crew = t.name.startsWith("Crew")
                    return (
                      <tr key={t.id}>
                        <td>
                          <span className="flex items-center gap-3">
                            <span className={"grid size-9 shrink-0 place-items-center rounded-full text-[11px] font-semibold " + (crew ? "bg-muted" : "bg-primary text-primary-foreground")}>{t.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>
                            <span><span className="block font-semibold">{t.name}</span><span className="mt-0.5 block text-[10px] text-muted-foreground">{crew ? "Field crew" : "Team member"}</span></span>
                          </span>
                        </td>
                        <td>{t.weekdayHours}</td>
                        <td className={t.saturdayHours === "Off" ? "text-muted-foreground" : ""}>{t.saturdayHours}</td>
                        <td>
                          <span className="block">{t.capacity}</span>
                          {pct !== null && <span className="mt-1.5 block h-1.5 w-32 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label={`${t.name} capacity`} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><span className="block h-full rounded-full bg-primary" style={{ width: pct + "%" }} /></span>}
                        </td>
                        <td>
                          <span className={"inline-flex h-[22px] items-center rounded-full px-2.5 text-[10px] font-medium " + (t.status === "Available" ? "bg-success-muted text-success" : t.status === "Limited" ? "bg-warning-muted text-warning" : "bg-muted text-foreground")}>● {t.status}</span>
                        </td>
                      </tr>
                    )
                  })}
            </tbody>
          </table>
        )}
      </div>
      <p className="mt-5 text-[11px] text-muted-foreground">Demo data · Actions preview the linked workflow without changing external systems.</p>
    </>
  )
}
