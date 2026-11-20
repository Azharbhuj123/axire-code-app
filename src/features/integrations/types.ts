import type { IconName } from "@/components/shared/icon"

export type IntegrationCategory = "calendar-email" | "payments" | "communication" | "accounting" | "marketing" | "other"

export interface Integration {
  id: string
  name: string
  description: string
  icon: IconName
  category: IntegrationCategory
  connected: boolean
  /** ISO timestamp of the (simulated) connection. */
  connectedAt: string | null
  account: string
  /** Result of the last "Test connection" run. */
  lastTest?: { ok: boolean; message: string; at: string; latencyMs: number }
}

export const categoryTabs = [
  { value: "all", label: "All integrations" },
  { value: "calendar-email", label: "Calendar & email" },
  { value: "payments", label: "Payments" },
  { value: "communication", label: "Communication" },
  { value: "accounting", label: "Accounting & files" },
  { value: "marketing", label: "Marketing & leads" },
] as const
