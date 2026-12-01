import type { IconName } from "@/components/shared/icon"

export interface NavItem {
  title: string
  to: string
  icon: IconName
  badge?: string
  /** Roles allowed to see this item. Omit for everyone. UI hint only: the API must enforce access. */
  roles?: string[]
  /** Shown only while the account is still being set up; hidden once onboarding is complete. */
  setupOnly?: boolean
}

export interface NavSection {
  label: string
  items: NavItem[]
}

export const navSections: NavSection[] = [
  { label: "Workspace", items: [{ title: "Dashboard", to: "/", icon: "dashboard" }] },
  {
    label: "Communication",
    items: [
      { title: "AI Receptionist", to: "/ai-receptionist", icon: "spark" },
      { title: "Call history", to: "/call-history", icon: "phone" },
    ],
  },
  {
    label: "Manage your business",
    items: [
      { title: "Leads & pipeline", to: "/leads", icon: "users" },
      { title: "Customers", to: "/customers", icon: "users" },
      { title: "Calendar", to: "/calendar", icon: "calendar" },
      { title: "Quotations", to: "/quotations", icon: "document" },
      { title: "Contracts", to: "/contracts", icon: "document" },
      { title: "Invoices & payments", to: "/invoices", icon: "wallet" },
      { title: "Jobs & projects", to: "/jobs", icon: "job" },
    ],
  },
  {
    label: "Grow & optimize",
    items: [
      { title: "Automations", to: "/automations", icon: "workflow" },
      { title: "Reviews & feedback", to: "/reviews", icon: "star" },
      { title: "Analytics & reports", to: "/analytics", icon: "chart" },
    ],
  },
  {
    label: "Workspace settings",
    items: [
      { title: "Integrations", to: "/integrations", icon: "link" },
      { title: "Business settings", to: "/settings", icon: "settings" },
      { title: "Getting started", to: "/getting-started", icon: "check", setupOnly: true },
    ],
  },
]

export const navItems = navSections.flatMap((s) => s.items)
