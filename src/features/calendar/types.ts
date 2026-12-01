export type AppointmentKind = "visit" | "phone" | "virtual" | "internal"
export type AppointmentStatus = "confirmed" | "pending" | "cancelled"

export const kindLabels: Record<AppointmentKind, string> = {
  visit: "Property visit",
  phone: "Phone call",
  virtual: "Google Meet",
  internal: "Internal",
}

/** Dates are plain calendar dates (YYYY-MM-DD) and times are minutes after midnight, both in the business timezone. */
export interface Appointment {
  id: string
  customerName: string
  customerId: string | null
  title: string
  kind: AppointmentKind
  date: string
  startMinutes: number
  endMinutes: number
  address: string
  ownerId: string
  ownerName: string
  status: AppointmentStatus
  phone: string
  email: string
  notes: string
  meetingLink: string | null
}

export type AppointmentInput = Pick<Appointment, "customerName" | "title" | "kind" | "date" | "startMinutes" | "endMinutes" | "address" | "ownerId">

export interface TeamMember {
  id: string
  name: string
  weekdayHours: string
  saturdayHours: string
  capacity: string
  status: "Available" | "Limited" | "On site"
}
