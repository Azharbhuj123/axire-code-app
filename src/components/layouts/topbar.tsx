import { SidebarTrigger } from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { Icon } from "@/components/shared/icon"
import { env } from "@/app/config/env"
import { useAppSelector } from "@/app/store/hooks"
import { selectUser } from "@/store/slices/auth-slice"
import { Breadcrumbs } from "./breadcrumbs"
import { UserMenu } from "./user-menu"

export function Topbar() {
  const user = useAppSelector(selectUser)
  return (
    <header className="flex h-[72px] shrink-0 items-center gap-3 border-b border-border bg-card px-4 md:px-8">
      <SidebarTrigger />
      <Breadcrumbs />
      <div className="ml-auto flex items-center gap-4">
        <div className="relative hidden w-80 lg:block">
          <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" />
          <input
            type="search"
            aria-label="Search"
            placeholder="Search anything…"
            className="h-[38px] w-full rounded-lg bg-muted pr-12 pl-10 text-xs outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
          />
          <kbd className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[10px] text-muted-foreground">⌘ K</kbd>
        </div>
        {env.demoMode && <Badge className="h-[25px] text-[9px] font-semibold uppercase">Demo mode</Badge>}
        <button type="button" aria-label="Notifications" className="grid size-9 place-items-center rounded-lg hover:bg-muted">
          <Icon name="bell" size={21} />
        </button>
        <UserMenu name={user?.name} role={user?.role} email={user?.email} />
      </div>
    </header>
  )
}
