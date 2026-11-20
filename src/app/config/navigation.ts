import { LayoutDashboardIcon, type LucideIcon } from "lucide-react"

export interface NavItem {
  title: string
  to: string
  icon: LucideIcon
  /** Roles allowed to see this item. Omit for everyone. UI hint only: the API must enforce access. */
  roles?: string[]
}

export const navItems: NavItem[] = [
  { title: "Dashboard", to: "/", icon: LayoutDashboardIcon },
]
