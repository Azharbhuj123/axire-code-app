import { memo, useEffect, useMemo, useState } from "react"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Dropdown } from "@/components/forms/dropdown"
import { Icon } from "@/components/shared/icon"

interface Props {
  timezone: string
  onTimezoneChange: (timezone: string) => void
}

function format(date: Date, timeZone: string, options: Intl.DateTimeFormatOptions) {
  try {
    return new Intl.DateTimeFormat("en-US", { ...options, timeZone }).format(date)
  } catch {
    return new Intl.DateTimeFormat("en-US", options).format(date)
  }
}

/** The calendar day in `timeZone`, as a local Date so the calendar highlights the right cell. */
function todayIn(timeZone: string) {
  // en-US numeric dates are M/D/YYYY.
  const [m, d, y] = format(new Date(), timeZone, { year: "numeric", month: "numeric", day: "numeric" }).split("/").map(Number)
  return new Date(y, m - 1, d)
}

/** The ticking clock. It owns the one-second timer so only this text re-renders; the calendar and pickers around it stay still. */
const LiveClock = memo(function LiveClock({ timezone }: { timezone: string }) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return <p className="text-[26px] leading-8 font-semibold tabular-nums">{format(now, timezone, { hour: "numeric", minute: "2-digit", second: "2-digit" })}</p>
})

/** Header date chip: shows today in the business timezone and opens a clock, calendar and timezone picker. */
export function BusinessClock({ timezone, onTimezoneChange }: Props) {
  const [now, setNow] = useState(() => new Date())
  const [open, setOpen] = useState(false)
  const [month, setMonth] = useState(() => new Date())

  const zones = useMemo(() => {
    const all = Intl.supportedValuesOf("timeZone")
    return (all.includes(timezone) ? all : [timezone, ...all]).map((z) => ({ value: z, label: z.replace(/_/g, " ") }))
  }, [timezone])

  const today = todayIn(timezone)
  const chip = format(now, timezone, { weekday: "short", month: "short", day: "numeric", year: "numeric" })

  const todayMonth = new Date(today.getFullYear(), today.getMonth(), 1)
  const viewingOtherMonth = month.getFullYear() !== todayMonth.getFullYear() || month.getMonth() !== todayMonth.getMonth()
  const zoneName = format(now, timezone, { timeZoneName: "short" }).split(" ").pop()

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setNow(new Date()) // fresh time the moment the panel opens
          setMonth(todayMonth)
        }
        setOpen(next)
      }}
    >
      <PopoverTrigger className="hidden h-9 cursor-pointer items-center gap-2.5 rounded-lg bg-card px-3 sm:flex text-[11px] font-medium outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-muted">
        <Icon name="calendar" />
        {chip} · {timezone}
        <Icon name="chevron" size={14} className="rotate-90" />
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="w-[21rem] gap-0 rounded-xl p-0">
        <div className="m-3 flex items-center justify-between gap-3 rounded-lg bg-muted px-4 py-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Local time</p>
            <LiveClock timezone={timezone} />
            <p className="truncate text-xs text-muted-foreground">{format(now, timezone, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p>
          </div>
          <span className="shrink-0 rounded-full bg-card px-2.5 py-1 text-[10px] font-semibold">{zoneName}</span>
        </div>

        <div className="px-3">
          <Calendar
            mode="single"
            selected={today}
            month={month}
            onMonthChange={setMonth}
            className="w-full p-0 [--cell-size:--spacing(9)]"
            classNames={{
              root: "w-full",
              month_caption: "flex h-9 items-center justify-center px-9 text-sm font-semibold",
              weekday: "flex-1 pb-1 text-[11px] font-medium text-muted-foreground",
              week: "mt-1 flex w-full",
              day: "flex-1 [&_button]:pointer-events-none [&_button]:cursor-default",
              outside: "[&_button]:font-normal [&_button]:text-muted-foreground/50",
            }}
          />
          <div className="flex h-9 items-center justify-end">
            {viewingOtherMonth && (
              <button
                type="button"
                onClick={() => setMonth(todayMonth)}
                className="cursor-pointer rounded-md px-2 py-1 text-xs font-semibold outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
              >
                Go to today
              </button>
            )}
          </div>
        </div>

        <div className="border-t border-border p-3">
          <label htmlFor="business-timezone" className="mb-1.5 block text-[11px] font-semibold">
            Business timezone
          </label>
          <Dropdown id="business-timezone" value={timezone} onChange={onTimezoneChange} options={zones} contentClassName="w-80" />
          <p className="mt-2 text-[11px] text-muted-foreground">Used for appointments, business hours and reminders.</p>
        </div>
      </PopoverContent>
    </Popover>
  )
}
