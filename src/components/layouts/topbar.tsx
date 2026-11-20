import { useEffect, useRef } from "react"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { Icon } from "@/components/shared/icon"
import { env } from "@/app/config/env"
import { useAppSelector } from "@/app/store/hooks"
import { selectUser } from "@/store/slices/auth-slice"
import { Breadcrumbs } from "./breadcrumbs"
import { UserMenu } from "./user-menu"

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform)

export function Topbar() {
  const user = useAppSelector(selectUser)
  const searchRef = useRef<HTMLInputElement>(null)

  // ⌘K / Ctrl K focuses the search box from anywhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  return (
    <header className="flex h-[72px] shrink-0 items-center gap-4 border-b border-border bg-card px-4 md:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger className="size-9 rounded-lg border border-border bg-card hover:bg-muted" />
        <span aria-hidden className="hidden h-5 w-px bg-border sm:block" />
        <Breadcrumbs />
      </div>

      <div className="ml-auto flex items-center gap-3 md:gap-4">
        <div className="relative hidden w-64 md:block lg:w-80">
          <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" />
          <input
            ref={searchRef}
            type="search"
            aria-label="Search"
            placeholder="Search anything…"
            className="h-10 w-full rounded-lg border border-transparent bg-muted pr-16 pl-10 text-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:bg-card focus-visible:ring-1 focus-visible:ring-foreground [&::-webkit-search-cancel-button]:hidden"
          />
          <kbd className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md border border-border bg-card px-1.5 py-0.5 font-sans text-[10px] font-medium text-muted-foreground">
            {isMac ? "⌘ K" : "Ctrl K"}
          </kbd>
        </div>

        {env.demoMode && <Badge className="hidden h-[25px] text-[9px] font-semibold uppercase sm:inline-flex">Demo mode</Badge>}

        <button
          type="button"
          aria-label="Notifications"
          className="relative grid size-10 cursor-pointer place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Icon name="bell" size={21} />
          {/* Unread indicator: wire to real notification data when the API exists. */}
          <span aria-hidden className="absolute top-2.5 right-2.5 size-2 rounded-full bg-primary ring-2 ring-card" />
        </button>

        <span aria-hidden className="hidden h-6 w-px bg-border sm:block" />
        <UserMenu name={user?.name} role={user?.role} email={user?.email} />
      </div>
    </header>
  )
}
