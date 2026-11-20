/**
 * Application architecture (Figma: Axirecode / Application architecture).
 * Shared workspace shell → contextual module tabs → focused detail views → guided action states.
 *
 * This is the single source of truth for routes, breadcrumbs and the contextual module tabs.
 * The sidebar (navigation.ts) links into these pages.
 */
export interface ModulePage {
  title: string
  path: string
}

export interface ModuleGroup {
  id: string
  label: string
  pages: ModulePage[]
}

export const moduleGroups: ModuleGroup[] = [
  {
    id: "overview",
    label: "Overview",
    pages: [
      { title: "Dashboard", path: "/" },
      { title: "Getting started", path: "/getting-started" },
      { title: "Activity center", path: "/activity" },
    ],
  },
  {
    id: "ai-communication",
    label: "AI & Communication",
    pages: [
      { title: "AI Receptionist", path: "/ai-receptionist" },
      { title: "Call history", path: "/call-history" },
      { title: "Conversations", path: "/conversations" },
      { title: "Voice agent settings", path: "/voice-agent" },
    ],
  },
  {
    id: "customer-management",
    label: "Customer Management",
    pages: [
      { title: "Leads", path: "/leads" },
      { title: "Customers", path: "/customers" },
      { title: "Pipeline", path: "/pipeline" },
    ],
  },
  {
    id: "scheduling",
    label: "Scheduling",
    pages: [
      { title: "Calendar", path: "/calendar" },
      { title: "Appointments", path: "/appointments" },
      { title: "Team availability", path: "/availability" },
    ],
  },
  {
    id: "sales-documents",
    label: "Sales & Documents",
    pages: [
      { title: "Quotations", path: "/quotations" },
      { title: "Contracts", path: "/contracts" },
      { title: "E-signatures", path: "/e-signatures" },
    ],
  },
  {
    id: "financials",
    label: "Financials",
    pages: [
      { title: "Invoices", path: "/invoices" },
      { title: "Payments", path: "/payments" },
      { title: "Payment history", path: "/payment-history" },
    ],
  },
  {
    id: "operations",
    label: "Operations",
    pages: [
      { title: "Jobs & projects", path: "/jobs" },
      { title: "Job scheduling", path: "/job-scheduling" },
      { title: "Task management", path: "/tasks" },
    ],
  },
  {
    id: "customer-experience",
    label: "Customer Experience",
    pages: [
      { title: "Follow-ups", path: "/follow-ups" },
      { title: "Reviews & feedback", path: "/reviews" },
    ],
  },
  {
    id: "business-intelligence",
    label: "Business Intelligence",
    pages: [
      { title: "Analytics", path: "/analytics" },
      { title: "Reports", path: "/reports" },
    ],
  },
  {
    id: "configuration",
    label: "Configuration",
    pages: [
      { title: "Automation workflows", path: "/automations" },
      { title: "Integrations", path: "/integrations" },
      { title: "Business profile", path: "/business-profile" },
      { title: "Team & permissions", path: "/team" },
      { title: "Subscription & billing", path: "/billing" },
      { title: "Settings", path: "/settings" },
    ],
  },
]

export function findModuleGroup(pathname: string): ModuleGroup | undefined {
  return moduleGroups.find((g) => g.pages.some((p) => p.path === pathname))
}
