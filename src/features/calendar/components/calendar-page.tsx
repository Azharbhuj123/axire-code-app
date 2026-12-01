import { useMemo, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Dropdown } from "@/components/forms/dropdown"
import { BusinessClock } from "@/components/shared/business-clock"
import { ErrorState } from "@/components/shared/error-state"
import { Icon } from "@/components/shared/icon"
import { PageHeader } from "@/components/shared/page-header"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { cn } from "@/lib/utils"
import { useAppointments, useTeam } from "../api/get-calendar"
import { addDays, addMonths, fmtLong, fmtMinutes, fmtMonthYear, fmtRange, fmtWeekday, isYmd, monthGrid, startOfMonth, startOfWeek, todayIn, toDate, tzAbbreviation, weekLabel } from "../dates"
import { kindLabels, type Appointment } from "../types"
import { BookAppointmentDialog } from "./book-appointment-dialog"
import { CalendarTabs } from "./calendar-tabs"

const FIRST_HOUR = 8
const LAST_HOUR = 18
const HOUR_PX = 56
const hours = Array.from({ length: LAST_HOUR - FIRST_HOUR + 1 }, (_, i) => FIRST_HOUR + i)
const hourLabel = (h: number) => `${String(h).padStart(2, "0")}:00`
const viewOptions = [
  { value: "week", label: "Week view" },
  { value: "month", label: "Month view" },
]

/** Side-by-side lanes, sized per group of appointments that actually overlap (not for the whole day). */
function layoutDay(items: Appointment[]) {
  const sorted = [...items].sort((a, b) => a.startMinutes - b.startMinutes || b.endMinutes - a.endMinutes)
  const out: { a: Appointment; lane: number; lanes: number }[] = []
  let group: { a: Appointment; lane: number }[] = []
  let laneEnds: number[] = []
  let groupEnd = -1
  const flush = () => {
    for (const g of group) out.push({ ...g, lanes: laneEnds.length })
    group = []
    laneEnds = []
  }
  for (const a of sorted) {
    if (group.length && a.startMinutes >= groupEnd) flush()
    let lane = laneEnds.findIndex((end) => end <= a.startMinutes)
    if (lane === -1) lane = laneEnds.length
    laneEnds[lane] = a.endMinutes
    groupEnd = Math.max(groupEnd, a.endMinutes)
    if (group.length === 0) groupEnd = a.endMinutes
    group.push({ a, lane })
  }
  flush()
  return out
}

const tone = (a: Appointment, highlighted: boolean) =>
  a.status === "cancelled" ? "bg-muted text-muted-foreground line-through" : highlighted ? "bg-primary text-primary-foreground" : a.status === "confirmed" && a.kind !== "internal" ? "bg-accent" : "bg-muted"


const clock = (m: number) => `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, "0")}`
const kindPill: Record<Appointment["kind"], string> = { visit: "Visit", virtual: "Virtual", phone: "Phone", internal: "Team" }
const weekdayShort = (ymd: string) => new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(toDate(ymd))
const detailOf = (a: Appointment) =>
  a.kind === "internal"
    ? a.title
    : [kindLabels[a.kind], a.kind === "visit" ? a.address.split(",")[0] : a.kind === "virtual" ? a.ownerName : ""].filter(Boolean).join(" · ")

/** The phone layout: the day's title and a plus button, the week as seven day chips, and the day's appointments as cards. */
function MobileCalendar({
  selected,
  today,
  days,
  active,
  all,
  loading,
  error,
  onRetry,
  onSelect,
  onWeek,
  onBook,
}: {
  selected: string
  today: string
  days: string[]
  active: Appointment[]
  all: Appointment[]
  loading: boolean
  error: Error | null
  onRetry: () => void
  onSelect: (ymd: string) => void
  onWeek: (dir: 1 | -1) => void
  onBook: () => void
}) {
  const [touchX, setTouchX] = useState<number | null>(null)
  const nextUp = active[0]?.id
  return (
    <div className="md:hidden">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[34px] leading-10 font-bold tracking-[-0.02em]">Calendar</h1>
          <p className="mt-1 text-[15px] text-muted-foreground" aria-live="polite">
            {fmtLong(selected)} · {active.length} {active.length === 1 ? "appointment" : "appointments"}
          </p>
        </div>
        <button
          type="button"
          aria-label="New appointment"
          onClick={onBook}
          className="grid size-14 shrink-0 cursor-pointer place-items-center rounded-2xl bg-primary text-primary-foreground shadow-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-95"
        >
          <Icon name="plus" size={26} />
        </button>
      </div>

      <div
        className="glass rounded-3xl border border-border bg-card p-1.5"
        onTouchStart={(e) => setTouchX(e.touches[0]?.clientX ?? null)}
        onTouchEnd={(e) => {
          const end = e.changedTouches[0]?.clientX
          if (touchX !== null && end !== undefined && Math.abs(end - touchX) > 60) onWeek(end < touchX ? 1 : -1)
          setTouchX(null)
        }}
      >
        <div className="flex items-center justify-between px-2 pt-1 pb-0.5">
          <button type="button" aria-label="Previous week" className="grid size-8 cursor-pointer place-items-center rounded-lg text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring" onClick={() => onWeek(-1)}>
            <Icon name="chevron" size={14} className="rotate-180" />
          </button>
          <span className="text-[11px] font-medium text-muted-foreground">{weekLabel(days[0]!)}</span>
          <button type="button" aria-label="Next week" className="grid size-8 cursor-pointer place-items-center rounded-lg text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring" onClick={() => onWeek(1)}>
            <Icon name="chevron" size={14} />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-0.5">
          {days.map((d) => {
            const on = d === selected
            const busy = all.some((a) => a.date === d && a.status !== "cancelled")
            return (
              <button
                key={d}
                type="button"
                aria-label={fmtLong(d)}
                aria-pressed={on}
                onClick={() => onSelect(d)}
                className={cn(
                  "relative flex w-full min-w-0 cursor-pointer flex-col items-center gap-1 rounded-2xl px-0.5 py-2.5 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  on ? "bg-primary text-primary-foreground" : "text-foreground/90 active:bg-muted",
                )}
              >
                <span className={cn("text-[12px]", on ? "font-medium" : "text-muted-foreground")}>{weekdayShort(d)}</span>
                <span className="text-[22px] leading-7 font-semibold tabular-nums">{toDate(d).getDate()}</span>
                <span aria-hidden className={cn("size-1 rounded-full", d === today ? (on ? "bg-primary-foreground" : "bg-success") : busy ? (on ? "bg-primary-foreground/50" : "bg-muted-foreground/50") : "bg-transparent")} />
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {error ? (
          <ErrorState title="We couldn’t load the calendar" description="Check your connection and try again." details={error.message} onRetry={onRetry} />
        ) : loading ? (
          <>
            <Skeleton className="h-[92px] rounded-3xl" />
            <Skeleton className="h-[92px] rounded-3xl" />
          </>
        ) : active.length === 0 ? (
          <div className="glass rounded-3xl border border-border bg-card p-6 text-center">
            <p className="text-base font-semibold">Nothing booked</p>
            <p className="mt-1 text-sm text-muted-foreground">{fmtLong(selected)} is free.</p>
            <Button className="mt-4 w-full" onClick={onBook}>
              Book an appointment
            </Button>
          </div>
        ) : (
          active.map((a) => (
            <Link
              key={a.id}
              to={`/calendar/appointments/${a.id}`}
              className={cn(
                "glass flex items-center gap-4 rounded-3xl border px-4 py-4 outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99]",
                a.id === nextUp ? "border-primary/40 bg-primary/15" : "border-border bg-card",
              )}
            >
              <span className="w-[3.25rem] shrink-0 text-[19px] leading-6 font-bold text-success tabular-nums">{clock(a.startMinutes)}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[17px] leading-6 font-semibold">{a.customerName}</span>
                <span className="block truncate text-[14px] text-muted-foreground">{detailOf(a)}</span>
              </span>
              <span className="shrink-0 rounded-full border border-primary/40 bg-primary/15 px-3 py-1 text-[13px] font-medium text-success">{kindPill[a.kind]}</span>
            </Link>
          ))
        )}
      </div>
    </div>
  )
}

export default function CalendarPage() {
  const [timezone, setTimezone] = useBusinessTimezone()
  const [params, setParams] = useSearchParams()
  const today = todayIn(timezone)
  const dateParam = params.get("date")
  const selected = isYmd(dateParam) ? dateParam : today
  const view = params.get("view") === "month" ? "month" : "week"
  const ownerId = params.get("owner") ?? "all"
  const [booking, setBooking] = useState<{ date: string; startMinutes?: number } | null>(null)

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "") next.delete(k)
      else next.set(k, v)
    }
    setParams(next, { replace: true })
  }
  const go = (date: string) => set({ date: date === today ? null : date })

  const weekStart = startOfWeek(selected)
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  const grid = monthGrid(selected)
  const from = view === "week" ? weekStart : grid[0]
  const to = view === "week" ? addDays(weekStart, 6) : grid[41]
  const { data, isLoading, error, refetch } = useAppointments(from, to)
  const { data: team } = useTeam()

  const visible = useMemo(() => (data ?? []).filter((a) => ownerId === "all" || a.ownerId === ownerId), [data, ownerId])
  const byDay = useMemo(() => {
    const m = new Map<string, Appointment[]>()
    for (const a of visible) m.set(a.date, [...(m.get(a.date) ?? []), a])
    return m
  }, [visible])
  const dayItems = [...(byDay.get(selected) ?? [])].sort((a, b) => a.startMinutes - b.startMinutes)
  const active = dayItems.filter((a) => a.status !== "cancelled")
  const nextUp = active[0]?.id

  const step = (dir: 1 | -1) => go(view === "week" ? addDays(selected, 7 * dir) : addMonths(selected, dir))
  const label = view === "week" ? weekLabel(weekStart) : fmtMonthYear(selected)
  const ownerOptions = [{ value: "all", label: "All team members" }, ...(team ?? []).map((t) => ({ value: t.id, label: t.name }))]
  const members = new Set(active.map((a) => a.ownerId)).size

  const chevron = "grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg border border-border bg-card outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"

  return (
    <>
      <MobileCalendar
        selected={selected}
        today={today}
        days={days}
        active={active}
        all={visible}
        loading={isLoading}
        error={error ?? null}
        onRetry={() => void refetch()}
        onSelect={go}
        onWeek={(dir) => go(addDays(selected, 7 * dir))}
        onBook={() => setBooking({ date: selected })}
      />
      <div className="hidden md:block">
      <PageHeader title="Calendar" description="A clear view of the day ahead." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <CalendarTabs active="/calendar" />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Button variant="secondary" className="w-[110px]" onClick={() => go(today)} disabled={selected === today && view === "week" && weekStart === startOfWeek(today)}>
          Today
        </Button>
        <button type="button" aria-label={view === "week" ? "Previous week" : "Previous month"} className={chevron} onClick={() => step(-1)}>
          <Icon name="chevron" size={16} className="rotate-180" />
        </button>
        <button type="button" aria-label={view === "week" ? "Next week" : "Next month"} className={chevron} onClick={() => step(1)}>
          <Icon name="chevron" size={16} />
        </button>
        <h2 className="min-w-[13rem] text-[19px] font-semibold" aria-live="polite">
          {label}
        </h2>
        <div className="ml-auto flex flex-wrap gap-3">
          <div className="w-[150px]">
            <Dropdown aria-label="Calendar view" value={view} onChange={(v) => set({ view: v === "week" ? null : v })} options={viewOptions} />
          </div>
          <div className="w-[180px]">
            <Dropdown value={ownerId} onChange={(v) => set({ owner: v === "all" ? null : v })} options={ownerOptions} />
          </div>
          <Button className="w-[160px]" onClick={() => setBooking({ date: selected })}>
            New appointment
          </Button>
        </div>
      </div>

      {error ? (
        <ErrorState title="We couldn’t load the calendar" description="Check your connection and try again." details={error.message} onRetry={() => void refetch()} />
      ) : (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_266px]">
          {isLoading ? (
            <Skeleton className="h-[640px]" />
          ) : view === "week" ? (
            <Card className="gap-0 overflow-x-auto p-0">
              <div className="min-w-[720px]">
                <div className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] border-b border-border">
                  <div className="px-4 py-4 text-[10px] font-medium text-muted-foreground">{tzAbbreviation(timezone)}</div>
                  {days.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => go(d)}
                      className={cn("cursor-pointer border-l border-border px-3 py-4 text-left text-xs outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset", d === selected ? "font-semibold text-success" : "font-medium text-muted-foreground")}
                    >
                      {fmtWeekday(d)}
                      {d === today && <span className="ml-1.5 inline-block size-1.5 rounded-full bg-primary align-middle" aria-label="Today" />}
                    </button>
                  ))}
                </div>
                <div className="relative grid grid-cols-[64px_repeat(7,minmax(0,1fr))]" style={{ height: (hours.length - 1) * HOUR_PX + 24 }}>
                  <div className="relative">
                    {hours.map((h) => (
                      <span key={h} className="absolute left-4 -translate-y-1/2 text-[10px] text-muted-foreground" style={{ top: 12 + (h - FIRST_HOUR) * HOUR_PX }}>
                        {hourLabel(h)}
                      </span>
                    ))}
                  </div>
                  {days.map((d) => (
                    <div
                      key={d}
                      className={cn("relative cursor-pointer border-l border-border", d === selected && "bg-accent/30")}
                      onClick={(e) => {
                        if (e.target !== e.currentTarget) return
                        const rect = e.currentTarget.getBoundingClientRect()
                        const minutes = Math.round(((e.clientY - rect.top - 12) / HOUR_PX) * 2) / 2
                        setBooking({ date: d, startMinutes: Math.min(LAST_HOUR - 1, Math.max(FIRST_HOUR, FIRST_HOUR + Math.floor(minutes))) * 60 })
                      }}
                      title="Click an empty slot to book"
                    >
                      {layoutDay(byDay.get(d) ?? []).map(({ a, lane, lanes }) => (
                        <Link
                          key={a.id}
                          to={`/calendar/appointments/${a.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className={cn("absolute z-10 cursor-pointer overflow-hidden rounded-lg px-2 py-1.5 outline-none transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring", tone(a, a.id === nextUp && d === selected))}
                          style={{
                            top: 12 + ((a.startMinutes - FIRST_HOUR * 60) / 60) * HOUR_PX,
                            height: Math.max(26, ((a.endMinutes - a.startMinutes) / 60) * HOUR_PX - 2),
                            left: `calc(${(lane / lanes) * 100}% + 4px)`,
                            width: `calc(${100 / lanes}% - 8px)`,
                          }}
                        >
                          <p className="truncate text-[11px] font-semibold">{a.customerName}</p>
                          <p className={cn("truncate text-[10px]", a.id === nextUp && d === selected ? "text-primary-foreground/75" : "text-muted-foreground")}>{a.title}</p>
                          {a.endMinutes - a.startMinutes >= 60 && <p className={cn("mt-1 truncate text-[9px] font-medium", a.id === nextUp && d === selected ? "text-primary-foreground" : "text-success")}>{fmtRange(a.startMinutes, a.endMinutes)}</p>}
                        </Link>
                      ))}
                    </div>
                  ))}
                  <div className="pointer-events-none absolute inset-x-0 top-0">
                    {hours.map((h) => (
                      <div key={h} className="absolute right-0 left-16 h-px bg-border" style={{ top: 12 + (h - FIRST_HOUR) * HOUR_PX }} />
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="gap-0 p-5">
              <div className="grid grid-cols-7 gap-2 pb-3 text-[10px] font-semibold text-muted-foreground">
                {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((d) => (
                  <span key={d} className="px-1">
                    {d}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-2">
                {grid.map((d) => {
                  const items = (byDay.get(d) ?? []).filter((a) => a.status !== "cancelled")
                  const inMonth = d.slice(0, 7) === startOfMonth(selected).slice(0, 7)
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => go(d)}
                      onDoubleClick={() => setBooking({ date: d })}
                      aria-label={`${fmtLong(d)}, ${items.length} appointments`}
                      aria-pressed={d === selected}
                      className={cn(
                        "flex h-[100px] cursor-pointer flex-col gap-1 rounded-lg border p-2 text-left outline-none transition-colors hover:border-foreground/30 focus-visible:ring-2 focus-visible:ring-ring",
                        d === selected ? "border-primary bg-accent" : "border-border bg-card",
                        !inMonth && "opacity-45",
                      )}
                    >
                      <span className={cn("text-[13px] font-medium", d === today && "font-bold text-success")}>{toDate(d).getDate()}</span>
                      {items.slice(0, 2).map((a, i) => (
                        <span key={a.id} className={cn("truncate rounded-[5px] px-1.5 py-1 text-[9px] font-medium", i === 0 && d === selected ? "bg-primary text-primary-foreground" : "bg-muted")}>
                          {fmtMinutes(a.startMinutes).replace(":00", "").replace(" ", "").toLowerCase()} {a.customerName.split(" ")[0]}
                        </span>
                      ))}
                      {items.length > 2 && <span className="text-[9px] text-muted-foreground">+{items.length - 2} more</span>}
                    </button>
                  )
                })}
              </div>
            </Card>
          )}

          <Card className="gap-0 p-5">
            <h3 className="text-[15px] font-semibold">{fmtLong(selected)}</h3>
            <p className="mt-1 text-[10px] text-muted-foreground">
              {active.length} {active.length === 1 ? "appointment" : "appointments"} · {members} team {members === 1 ? "member" : "members"}
            </p>
            <Badge variant="success" className="mt-3 h-[25px] w-fit text-[10px]">
              ● {members <= 3 ? "All teams available" : "Busy day"}
            </Badge>
            {dayItems.length === 0 ? (
              <div className="mt-6 rounded-xl bg-muted p-4 text-xs text-muted-foreground">
                Nothing booked.
                <Button variant="secondary" size="sm" className="mt-3 w-full" onClick={() => setBooking({ date: selected })}>
                  Book an appointment
                </Button>
              </div>
            ) : (
              <ol className="mt-5 divide-y divide-border">
                {dayItems.map((a) => (
                  <li key={a.id} className="py-4 first:pt-0">
                    <Link to={`/calendar/appointments/${a.id}`} className="block cursor-pointer rounded-md outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">
                      <p className="text-[11px] font-semibold text-success">{fmtMinutes(a.startMinutes)}</p>
                      <p className={cn("mt-1.5 text-sm font-semibold", a.status === "cancelled" && "line-through")}>{a.customerName}</p>
                    </Link>
                    <p className="mt-1 text-[11px] font-medium">{a.kind === "internal" ? a.title : kindLabels[a.kind]}</p>
                    <p className="mt-1 text-[10px] text-muted-foreground">{a.kind === "visit" ? a.address.split(",")[0] : a.kind === "phone" ? a.phone : a.kind === "virtual" ? "Link pending connection" : ""}</p>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {a.ownerName} · {a.status === "cancelled" ? "Cancelled" : a.status === "pending" ? "Pending" : "Confirmed"}
                    </p>
                  </li>
                ))}
              </ol>
            )}
            <p className="mt-6 text-[10px] leading-4 text-muted-foreground">
              Calendar provider not connected.
              <br />
              All bookings are local demo data.
            </p>
          </Card>
        </div>
      )}

      </div>

      <BookAppointmentDialog open={booking !== null} onOpenChange={(o) => !o && setBooking(null)} timezone={timezone} defaults={booking ?? undefined} />
    </>
  )
}
