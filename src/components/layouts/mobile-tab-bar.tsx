import { NavLink, useLocation } from "react-router-dom"
import { MenuIcon } from "lucide-react"
import { useSidebar } from "@/components/ui/sidebar"
import { Icon, type IconName } from "@/components/shared/icon"
import { cn } from "@/lib/utils"

const tabs: { label: string; to: string; icon: IconName; match: (p: string) => boolean }[] = [
  { label: "Home", to: "/", icon: "dashboard", match: (p) => p === "/" },
  { label: "Calls", to: "/call-history", icon: "phone", match: (p) => p.startsWith("/call-history") || p.startsWith("/ai-receptionist") || p.startsWith("/conversations") },
  { label: "Leads", to: "/leads", icon: "users", match: (p) => p.startsWith("/leads") || p.startsWith("/customers") },
  { label: "Calendar", to: "/calendar", icon: "calendar", match: (p) => p.startsWith("/calendar") },
]

/** Phone-sized navigation: three quick destinations and a More tab that opens the full menu. Hidden from tablet up. */
export function MobileTabBar() {
  const { pathname } = useLocation()
  const { openMobile, setOpenMobile } = useSidebar()
  const item = "relative flex min-h-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 text-[10px] font-medium outline-none rounded-[18px] focus-visible:bg-muted"
  return (
    <nav aria-label="Main" className="fixed inset-x-3 bottom-[var(--tabbar-gap)] z-40 flex h-[var(--tabbar-h)] gap-1 rounded-[22px] border border-border bg-background/95 p-1 shadow-[0_10px_30px_rgba(0,0,0,0.35)] backdrop-blur-xl md:hidden">
      {tabs.map((t) => {
        const active = t.match(pathname)
        return (
          <NavLink key={t.to} to={t.to} aria-current={active ? "page" : undefined} className={cn(item, active ? "bg-accent text-accent-foreground" : "text-muted-foreground")}>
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
