import { NavLink } from "react-router-dom"
import { cn } from "@/lib/utils"
import { pageTabBarClass, pageTabClass } from "./page-tab-styles"

export interface PageTab {
  label: string
  to: string
}

/** The shared tab bar: a white card holding pill links, lime for the current page. */
export function PageTabs({ label, tabs, className }: { label: string; tabs: PageTab[]; className?: string }) {
  return (
    <nav aria-label={label} className={cn(pageTabBarClass, className)}>
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end
          className={({ isActive }) => pageTabClass(isActive)}
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  )
}
