export type Relationship = "new" | "active" | "repeat" | "payment_due"

export const relationshipLabels: Record<Relationship, string> = {
  new: "New lead",
  active: "Active customer",
  repeat: "Repeat customer",
  payment_due: "Payment due",
}

export interface Property {
  id: string
  address: string
  city: string
  primary: boolean
}

export interface CustomerJob {
  id: string
  title: string
  amount: number
  detail: string
}

export interface Customer {
  id: string
  name: string
  email: string
  phone: string
  /** ISO date. */
  customerSince: string
  relationship: Relationship
  lifetimeValue: number
  lastActivity: string
  service: string
  properties: Property[]
  completedJobs: number
  jobs: CustomerJob[]
  timeline: { at: string; title: string }[]
  notes: string
  review: { label: string; quote: string } | null
}

export interface CustomersQuery {
  page: number
  pageSize: number
  search?: string
  service?: string
}

export interface CustomersPage {
  data: Customer[]
  total: number
  services: string[]
  summary: { totalCustomers: number; repeatCustomers: number; averageLifetimeValue: number; satisfaction: number }
}

export interface NewCustomerInput {
  name: string
  email: string
  phone: string
  address: string
  city: string
  service: string
}
