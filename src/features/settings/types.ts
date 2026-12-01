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
    weekHours?: { day: string; closed: boolean; open: number; close: number }[]
  }
  preferences: { customerNotifications: boolean; ownerAlerts: boolean; twoFactor: boolean; channels?: Record<string, { email: boolean; sms: boolean; push: boolean }>; retention?: string }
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

export const defaultWeekHours = [
  ...["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].map((day) => ({ day, closed: false, open: 480, close: 1020 })),
  { day: "Saturday", closed: false, open: 540, close: 780 },
  { day: "Sunday", closed: true, open: 540, close: 780 },
]

export const notificationEvents = ["New lead", "Missed call", "Appointment booked", "Quotation accepted", "Payment received", "Review received"]
export const defaultChannels = Object.fromEntries(notificationEvents.map((e, i) => [e, { email: true, sms: i < 2 || i === 3, push: i % 2 === 0 }]))
export const retentionOptions = ["12 months", "24 months", "7 years"]
