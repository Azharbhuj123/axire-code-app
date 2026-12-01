import { useState } from "react"
import { Link } from "react-router-dom"
import { Wordmark } from "@/components/shared/wordmark"
import { DownloadAppButton } from "@/components/shared/download-app-button"
import { ThemeSwitcher } from "@/components/shared/theme-switcher"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import { Icon } from "@/components/shared/icon"
import { env } from "@/app/config/env"
import { Breadcrumbs } from "./breadcrumbs"
import { CommandPalette } from "./command-palette"
import { NotificationsMenu } from "./notifications-menu"
import { UserMenu } from "./user-menu"

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform)

export function Topbar() {
  const [searchOpen, setSearchOpen] = useState(false)

  return (
    <header className="glass-bar electron-drag flex h-14 shrink-0 items-center gap-4 border-b border-border bg-card/60 px-4 pt-[env(safe-area-inset-top)] md:h-[72px] md:px-8">
      <Link to="/" aria-label="Axirecode home" className="flex shrink-0 items-center md:hidden"><Wordmark /></Link>
      <div className="hidden min-w-0 items-center gap-3 md:flex">
        <SidebarTrigger className="size-9 rounded-lg border border-input bg-secondary hover:bg-muted" />
        <span aria-hidden className="hidden h-5 w-px bg-border sm:block" />
        <Breadcrumbs />
      </div>

      <div className="ml-auto flex items-center gap-3 md:gap-4">
        {/* Opens the floating search. The keyboard shortcut is handled by the palette itself. */}
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          aria-label="Search pages and actions"
          className="relative hidden h-10 w-64 cursor-pointer items-center rounded-[12px] border border-input bg-input-bg pr-2.5 pl-10 text-left text-xs text-muted-foreground outline-none transition-colors hover:border-ring/50 focus-visible:ring-2 focus-visible:ring-ring md:flex lg:w-80"
        >
          <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" />
          <span className="flex-1">Search anything…</span>
          <kbd className="rounded-md border border-input bg-card px-1.5 py-0.5 font-sans text-[10px] font-medium">{isMac ? "⌘ K" : "Ctrl K"}</kbd>
        </button>
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          aria-label="Search pages and actions"
          className="grid size-10 cursor-pointer place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring md:hidden"
        >
          <Icon name="search" size={20} />
        </button>

        <DownloadAppButton compact className="hidden xl:inline-flex" />

        {env.demoMode && <Badge className="hidden h-[25px] text-[9px] font-semibold uppercase sm:inline-flex">Demo mode</Badge>}

        <ThemeSwitcher compact className="hidden sm:inline-flex" />

        <NotificationsMenu />

        <span aria-hidden className="hidden h-6 w-px bg-border md:block" />
        <div className="hidden md:block"><UserMenu /></div>
      </div>

      <CommandPalette open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  )
}
