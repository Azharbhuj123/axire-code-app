import { useRef, useState } from "react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Icon } from "@/components/shared/icon"
import { cn } from "@/lib/utils"
import { addDays, addMonths, fmtMonthYear, fmtShort, isYmd, monthGrid, startOfMonth, toDate, toYmd } from "../dates"

interface Props {
  id?: string
  /** YYYY-MM-DD, or "" when empty. */
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  invalid?: boolean
  placeholder?: string
  className?: string
}

const weekdays = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]
const navButton = "grid size-8 cursor-pointer place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"

/** Custom date picker: a field that opens a month grid. Arrow keys move between days. */
export function DatePicker({ id, value, onChange, onBlur, invalid, placeholder = "Choose a date", className }: Props) {
  const [open, setOpen] = useState(false)
  const [month, setMonth] = useState(() => (isYmd(value) ? value : toYmd(new Date())))
  const gridRef = useRef<HTMLDivElement>(null)
  const today = toYmd(new Date())
  const selected = isYmd(value) ? value : null
  const days = monthGrid(month)
  const inShown = (d: string) => d.slice(0, 7) === month.slice(0, 7)
  // One day is in the tab order; arrow keys move between the rest.
  const anchor = selected && inShown(selected) ? selected : inShown(today) ? today : startOfMonth(month)

  const focusDay = (ymd: string) => {
    if (ymd.slice(0, 7) !== month.slice(0, 7)) setMonth(ymd)
    requestAnimationFrame(() => gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${ymd}"]`)?.focus())
  }

  const pick = (ymd: string) => {
    onChange(ymd)
    setOpen(false)
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) setMonth(selected ?? today)
        else onBlur?.()
        setOpen(next)
      }}
    >
      <PopoverTrigger
        id={id}
        aria-invalid={invalid || undefined}
        className={cn(
          "flex h-[42px] w-full cursor-pointer items-center gap-2 rounded-lg border border-transparent bg-muted px-3 text-left text-xs outline-none focus-visible:border-foreground focus-visible:ring-1 focus-visible:ring-foreground aria-invalid:border-destructive data-popup-open:border-foreground",
          className,
        )}
      >
        <Icon name="calendar" size={16} className="shrink-0 text-muted-foreground" />
        <span className={cn("truncate", !selected && "text-muted-foreground")}>{selected ? fmtShort(selected) : placeholder}</span>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[300px] gap-3 rounded-xl p-4 shadow-lg">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold" aria-live="polite">
            {fmtMonthYear(month)}
          </p>
          <div className="flex gap-1">
            <button type="button" aria-label="Previous month" className={navButton} onClick={() => setMonth(addMonths(month, -1))}>
              <Icon name="chevron" size={16} className="rotate-180" />
            </button>
            <button type="button" aria-label="Next month" className={navButton} onClick={() => setMonth(addMonths(month, 1))}>
              <Icon name="chevron" size={16} />
            </button>
          </div>
        </div>
        <div ref={gridRef} role="grid" aria-label={fmtMonthYear(month)} className="grid grid-cols-7 gap-y-1">
          {weekdays.map((d) => (
            <span key={d} className="pb-1 text-center text-[10px] font-semibold text-muted-foreground">
              {d}
            </span>
          ))}
          {days.map((d) => {
            const inMonth = d.slice(0, 7) === startOfMonth(month).slice(0, 7)
            const isSelected = d === selected
            return (
              <button
                key={d}
                type="button"
                data-date={d}
                tabIndex={d === anchor ? 0 : -1}
                aria-pressed={isSelected}
                aria-label={fmtShort(d)}
                onClick={() => pick(d)}
                onKeyDown={(e) => {
                  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]
                  if (step) {
                    e.preventDefault()
                    focusDay(addDays(d, step))
                  }
                }}
                className={cn(
                  "mx-auto grid size-9 cursor-pointer place-items-center rounded-lg text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected ? "bg-primary font-semibold text-primary-foreground" : "hover:bg-muted",
                  !inMonth && !isSelected && "text-muted-foreground/50",
                  d === today && !isSelected && "font-semibold text-success ring-1 ring-primary",
                )}
              >
                {toDate(d).getDate()}
              </button>
            )
          })}
        </div>
        <div className="flex items-center justify-between border-t border-border pt-3 text-xs font-semibold">
          <button type="button" className="cursor-pointer rounded-md px-2 py-1 text-muted-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring" onClick={() => pick("")}>
            Clear
          </button>
          <button type="button" className="cursor-pointer rounded-md px-2 py-1 text-success outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring" onClick={() => pick(today)}>
            Today
          </button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
