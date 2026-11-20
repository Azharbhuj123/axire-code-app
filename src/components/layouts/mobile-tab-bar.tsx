import { NavLink, useLocation } from "react-router-dom"
import { MenuIcon } from "lucide-react"
import { useSidebar } from "@/components/ui/sidebar"
import { Icon, type IconName } from "@/components/shared/icon"
import { cn } from "@/lib/utils"

const tabs: { label: string; to: string; icon: IconName; match: (p: string) => boolean }[] = [
  { label: "Home", to: "/", icon: "dashboard", match: (p) => p === "/" },
  { label: "Leads", to: "/leads", icon: "users", match: (p) => p.startsWith("/leads") || p.startsWith("/customers") },
  { label: "Schedule", to: "/calendar", icon: "calendar", match: (p) => p.startsWith("/calendar") },
]

/** Phone-sized navigation: three quick destinations and a More tab that opens the full menu. Hidden from tablet up. */
export function MobileTabBar() {
  const { pathname } = useLocation()
  const { openMobile, setOpenMobile } = useSidebar()
  const item = "relative flex min-h-14 flex-1 cursor-pointer flex-col items-center justify-center gap-1 text-[10px] font-medium outline-none focus-visible:bg-muted"
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
      {tabs.map((t) => {
        const active = t.match(pathname)
        return (
          <NavLink key={t.to} to={t.to} aria-current={active ? "page" : undefined} className={cn(item, active ? "text-foreground" : "text-muted-foreground")}>
            {active && <span aria-hidden className="absolute top-0 h-0.5 w-8 rounded-full bg-primary" />}
            <Icon name={t.icon} size={22} />
            {t.label}
          </NavLink>
        )
      })}
      <button type="button" aria-haspopup="dialog" aria-expanded={openMobile} onClick={() => setOpenMobile(true)} className={cn(item, openMobile ? "text-foreground" : "text-muted-foreground")}>
        <MenuIcon aria-hidden size={22} strokeWidth={1.5} />
        More
      </button>
    </nav>
  )
}
