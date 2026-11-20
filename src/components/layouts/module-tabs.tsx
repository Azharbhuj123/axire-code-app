import { NavLink, useLocation, useMatches } from "react-router-dom"
import { cn } from "@/lib/utils"
import { findModuleGroup } from "@/app/config/modules"
import type { RouteHandle } from "./breadcrumbs"

/** Contextual module tabs: the sibling pages of the current module group. */
export function ModuleTabs() {
  const group = findModuleGroup(useLocation().pathname)
  const hidden = useMatches().some((m) => (m.handle as RouteHandle | undefined)?.moduleTabs === false)
  if (hidden || !group || group.pages.length < 2) return null

  return (
    <nav aria-label={group.label} className="mb-6 flex flex-wrap gap-3 rounded-xl border border-border bg-card p-5">
      {group.pages.map((page) => (
        <NavLink
          key={page.path}
          to={page.path}
          end
          className={({ isActive }) =>
            cn(
              "rounded-lg px-3.5 py-2 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isActive ? "bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
            )
          }
        >
          {page.title}
        </NavLink>
      ))}
    </nav>
  )
}
