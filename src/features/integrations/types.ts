import type { IconName } from "@/components/shared/icon"

export type IntegrationCategory = "calendar-email" | "payments" | "communication" | "other"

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
}

export const categoryTabs = [
  { value: "all", label: "All integrations" },
  { value: "calendar-email", label: "Calendar & email" },
  { value: "payments", label: "Payments" },
  { value: "communication", label: "Communication" },
] as const
