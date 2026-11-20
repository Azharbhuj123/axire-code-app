import { useEffect, useRef, useState } from "react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Icon } from "@/components/shared/icon"
import { cn } from "@/lib/utils"
import { fmtMinutes } from "../dates"

interface Props {
  id?: string
  /** Minutes after midnight as a string, or "" when empty. */
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  invalid?: boolean
  className?: string
}

const hoursList = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
const minutesList = Array.from({ length: 12 }, (_, i) => i * 5)
const cell = "grid h-9 w-full cursor-pointer place-items-center rounded-lg text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring"

function Column({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0 flex-1">
      <p className="pb-1.5 text-center text-[10px] font-semibold text-muted-foreground">{label}</p>
      <div className="thin-scrollbar max-h-[216px] space-y-1 overflow-y-auto pr-0.5">{children}</div>
    </div>
  )
}

/** Custom time picker: hour, minute and AM/PM columns in a popover. Reports minutes after midnight. */
export function TimePicker({ id, value, onChange, onBlur, invalid, className }: Props) {
  const [open, setOpen] = useState(false)
  const total = value === "" ? null : Number(value)
  const h24 = total === null ? 9 : Math.floor(total / 60)
  const minute = total === null ? 0 : total % 60
  const pm = h24 >= 12
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  const panel = useRef<HTMLDivElement>(null)

  const set = (h: number, m: number, isPm: boolean) => onChange(String(((h % 12) + (isPm ? 12 : 0)) * 60 + m))

  // Bring the chosen hour and minute into view when the panel opens.
  useEffect(() => {
    if (open) requestAnimationFrame(() => panel.current?.querySelectorAll('[aria-checked="true"]').forEach((el) => el.scrollIntoView({ block: "center" })))
  }, [open])

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (!next) onBlur?.()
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
        <Icon name="clock" size={16} className="shrink-0 text-muted-foreground" />
        <span className={cn("truncate", total === null && "text-muted-foreground")}>{total === null ? "Select time" : fmtMinutes(total)}</span>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[248px] gap-3 rounded-xl p-4 shadow-lg">
        <div ref={panel} className="flex gap-2" role="radiogroup" aria-label="Time">
          <Column label="Hour">
            {hoursList.map((h) => (
              <button key={h} type="button" role="radio" aria-checked={h === h12 && total !== null} onClick={() => set(h, minute, pm)} className={cn(cell, h === h12 && total !== null ? "bg-primary font-semibold text-primary-foreground" : "hover:bg-muted")}>
                {h}
              </button>
            ))}
          </Column>
          <Column label="Min">
            {minutesList.map((m) => (
              <button key={m} type="button" role="radio" aria-checked={m === minute && total !== null} onClick={() => set(h12, m, pm)} className={cn(cell, m === minute && total !== null ? "bg-primary font-semibold text-primary-foreground" : "hover:bg-muted")}>
                {String(m).padStart(2, "0")}
              </button>
            ))}
          </Column>
          <Column label="">
            {(["AM", "PM"] as const).map((p) => (
              <button key={p} type="button" role="radio" aria-checked={(p === "PM") === pm && total !== null} onClick={() => set(h12, minute, p === "PM")} className={cn(cell, (p === "PM") === pm && total !== null ? "bg-primary font-semibold text-primary-foreground" : "hover:bg-muted")}>
                {p}
              </button>
            ))}
          </Column>
        </div>
        <button type="button" onClick={() => setOpen(false)} className="h-9 w-full cursor-pointer rounded-lg bg-primary text-xs font-semibold text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
          Done
        </button>
      </PopoverContent>
    </Popover>
  )
}
