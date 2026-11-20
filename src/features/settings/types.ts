export type Role = "Owner" | "Manager" | "Technician" | "Office admin"
export type Access = "Full" | "View" | "Limited" | "Assigned" | "None"
export type Invite = "2FA enabled" | "Invite accepted" | "Invite pending"

export interface TeamMember {
  id: string
  name: string
  email: string
  role: Role
  crm: Access
  finance: Access
  jobs: Access
  settings: Access
  security: Invite
}

export interface BusinessSettings {
  profile: {
    name: string
    industry: string
    email: string
    phone: string
    address: string
    categories: string
    serviceArea: string
    timezone: string
    currency: string
    dateFormat: string
    locale: string
    hours: string
    hoursNote: string
  }
  preferences: { customerNotifications: boolean; ownerAlerts: boolean; twoFactor: boolean }
  team: TeamMember[]
}

export const roles: Role[] = ["Owner", "Manager", "Technician", "Office admin"]
export const accessLevels: Access[] = ["Full", "View", "Limited", "Assigned", "None"]
export const presets: Record<Role, Pick<TeamMember, "crm" | "finance" | "jobs" | "settings">> = {
  Owner: { crm: "Full", finance: "Full", jobs: "Full", settings: "Full" },
  Manager: { crm: "Full", finance: "View", jobs: "Full", settings: "Limited" },
  Technician: { crm: "Assigned", finance: "None", jobs: "Assigned", settings: "None" },
  "Office admin": { crm: "Full", finance: "Limited", jobs: "View", settings: "None" },
}
