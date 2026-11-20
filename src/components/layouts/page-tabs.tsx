import { NavLink } from "react-router-dom"
import { cn } from "@/lib/utils"

export interface PageTab {
  label: string
  to: string
}

/** The shared tab bar: a white card holding pill links, lime for the current page. */
export function PageTabs({ label, tabs, className }: { label: string; tabs: PageTab[]; className?: string }) {
  return (
    <nav aria-label={label} className={cn("mb-6 flex flex-wrap gap-3 rounded-xl border border-border bg-card p-5", className)}>
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end
          className={({ isActive }) =>
            cn(
              "rounded-lg px-3.5 py-2 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isActive ? "bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
            )
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  )
}
