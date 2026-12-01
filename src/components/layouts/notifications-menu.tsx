import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Icon } from "@/components/shared/icon"
import { useNotifications, type NotificationView } from "@/features/notifications/use-notifications"
import { cn } from "@/lib/utils"

function timeAgo(iso?: string) {
  if (!iso) return null
  const seconds = Math.round((new Date(iso).getTime() - Date.now()) / 1000)
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" })
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [["day", 86400], ["hour", 3600], ["minute", 60]]
  for (const [unit, size] of steps) if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit)
  return "just now"
}

/** Bell with an unread badge and a panel listing notifications. */
export function NotificationsMenu() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const { items, unreadCount, markRead, markAllRead } = useNotifications()

  const openItem = (n: NotificationView) => {
    markRead(n.id)
    setOpen(false)
    if (n.href) navigate(n.href)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
        className="relative grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-muted"
      >
        <Icon name="bell" size={21} />
        {unreadCount > 0 && (
          <span
            aria-hidden
            className="absolute top-1 right-1 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[9px] leading-none font-semibold text-primary-foreground ring-2 ring-card"
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </PopoverTrigger>

      <PopoverContent align="end" sideOffset={8} className="w-[22rem] gap-0 rounded-xl p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div>
            <p className="text-sm font-semibold">Notifications</p>
            <p className="text-[11px] text-muted-foreground">{unreadCount > 0 ? `${unreadCount} unread` : "You’re all caught up"}</p>
          </div>
          <Button variant="ghost" size="sm" className="bg-transparent" disabled={unreadCount === 0} onClick={markAllRead}>
            Mark all read
          </Button>
        </div>

        {items.length === 0 ? (
          <div className="grid place-items-center px-6 py-12 text-center">
            <span className="grid size-11 place-items-center rounded-full bg-muted">
              <Icon name="bell" size={22} />
            </span>
            <p className="mt-3 text-sm font-semibold">Nothing new</p>
            <p className="mt-1 text-xs text-muted-foreground">New activity will appear here.</p>
          </div>
        ) : (
          <ul className="thin-scrollbar max-h-96 overflow-y-auto p-1.5">
            {items.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => openItem(n)}
                  className="flex w-full cursor-pointer items-start gap-3 rounded-lg px-2.5 py-2.5 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span aria-hidden className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-primary")} />
                  <span className="min-w-0 flex-1">
                    <span className={cn("block text-xs", n.read ? "font-medium" : "font-semibold")}>{n.title}</span>
                    {n.description && <span className="mt-0.5 block text-[11px] leading-4 text-muted-foreground">{n.description}</span>}
                    {timeAgo(n.createdAt) && <span className="mt-1 block text-[10px] text-muted-foreground">{timeAgo(n.createdAt)}</span>}
                  </span>
                  {n.href && <Icon name="chevron" size={14} className="mt-1 shrink-0" />}
                </button>
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  )
}
