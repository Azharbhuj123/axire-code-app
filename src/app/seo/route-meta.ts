import { matchPath } from "react-router-dom"

export interface PageMeta {
  title: string
  description: string
  keywords?: string[]
  /** Public pages may be indexed; the signed-in app never is. */
  index?: boolean
}

export const SITE_NAME = "Axirecode"
export const SITE_TAGLINE = "The AI-powered business OS for home service companies"
export const DEFAULT_META: PageMeta = {
  title: SITE_NAME,
  description: "Axirecode answers every call with an AI receptionist, turns conversations into booked jobs, and keeps quotes, contracts, invoices and crews moving in one place.",
  keywords: ["AI receptionist", "home services software", "CRM", "scheduling", "quotes", "invoices", "job management"],
}


/** Patterns use React Router syntax. The first match wins, so list specific routes before general ones. */
export const routeMeta: { pattern: string; meta: PageMeta }[] = [
  { pattern: "/login", meta: { title: "Sign in", description: "Sign in to Axirecode to manage calls, leads, appointments, quotes, contracts, invoices and jobs for your home service business.", index: true, keywords: ["login", "sign in", "Axirecode"] } },
  { pattern: "/getting-started", meta: { title: "Getting started", description: "Set up your business profile, services, hours, AI receptionist, phone number and calendar in about ten minutes." } },
  { pattern: "/ai-receptionist/configuration", meta: { title: "Agent configuration", description: "Control your AI receptionist’s voice, greeting, knowledge, qualification questions, hours, routing, emergency rules and languages." } },
  { pattern: "/ai-receptionist/test", meta: { title: "Test AI responses", description: "Preview how your AI receptionist will answer real caller scenarios before it goes live." } },
  { pattern: "/ai-receptionist", meta: { title: "AI receptionist", description: "See what your AI receptionist handled today: calls answered, leads qualified, visits booked and hours saved." } },
  { pattern: "/voice-agent", meta: { title: "Voice settings", description: "Choose your AI agent’s personality and languages and preview its voice." } },
  { pattern: "/conversations", meta: { title: "Conversations", description: "Every customer conversation across calls and messages in one continuous timeline." } },
  { pattern: "/call-history/:callId", meta: { title: "Call detail", description: "Read the AI summary and transcript of a call and jump straight to the lead." } },
  { pattern: "/call-history", meta: { title: "Call history", description: "Search every call by status, caller or source, with summaries, outcomes and transcripts." } },
  { pattern: "/leads/:leadId", meta: { title: "Lead profile", description: "Everything about a lead before you arrive: contact details, requirements, activity and next steps." } },
  { pattern: "/leads", meta: { title: "Leads & pipeline", description: "Drag leads through your pipeline, add new enquiries and see open pipeline value, win rate and new leads at a glance." } },
  { pattern: "/customers/properties", meta: { title: "Customer properties", description: "Every service address across your customers." } },
  { pattern: "/customers/insights", meta: { title: "Customer insights", description: "Lifetime value, repeat rate, top customers and value by service." } },
  { pattern: "/customers/:customerId", meta: { title: "Customer profile", description: "A customer’s properties, jobs, documents, payments and complete conversation history." } },
  { pattern: "/customers", meta: { title: "Customers", description: "Search your customer directory by name, address or email and see lifetime value and relationship status." } },
  { pattern: "/calendar/appointments/:appointmentId", meta: { title: "Appointment detail", description: "Appointment time, location, owner, confirmations and reminders." } },
  { pattern: "/calendar/appointments", meta: { title: "Appointments", description: "Upcoming, past and cancelled appointments across your team." } },
  { pattern: "/calendar/team", meta: { title: "Team availability", description: "See who is available, on site or near capacity, with hours and bookings for each person and crew." } },
  { pattern: "/calendar", meta: { title: "Calendar", description: "A clear week or month view of every appointment, filterable by team member." } },
  { pattern: "/quotations/new", meta: { title: "Quote builder", description: "Build a clear proposal step by step: customer, project, costs, discounts, payment milestones and send." } },
  { pattern: "/quotations/:quoteId/edit", meta: { title: "Edit quotation", description: "Continue a draft quotation from where you left off." } },
  { pattern: "/quotations", meta: { title: "Quotations", description: "Track every quotation from draft to accepted, with value, acceptance rate and document preview." } },
  { pattern: "/contracts/:contractId/sign", meta: { title: "Sign contract", description: "Review the agreement and sign. This is a prototype simulation." } },
  { pattern: "/contracts", meta: { title: "Contracts", description: "Create contracts from quotations, send for e-signature and follow the audit history." } },
  { pattern: "/invoices/:invoiceId", meta: { title: "Invoice detail", description: "Invoice lines, payment milestones, deposit and balance status." } },
  { pattern: "/invoices", meta: { title: "Invoices & payments", description: "Revenue collected, outstanding balances, overdue invoices, payments and refunds." } },
  { pattern: "/jobs/:jobId", meta: { title: "Job detail", description: "A job’s milestones, connected quotation, contract, invoice and assigned team." } },
  { pattern: "/jobs", meta: { title: "Jobs & projects", description: "The project board, job scheduling and task management for every active job." } },
  { pattern: "/automations/runs/:runId", meta: { title: "Workflow run", description: "Step-by-step result of an automation run." } },
  { pattern: "/automations", meta: { title: "Automations", description: "Build trigger, condition, action and delay workflows that follow up so you don’t have to." } },
  { pattern: "/reviews/request", meta: { title: "Review request", description: "Ask a happy customer for a review at the right moment." } },
  { pattern: "/reviews", meta: { title: "Reviews & feedback", description: "Customer ratings, recent feedback, review requests and responses." } },
  { pattern: "/analytics", meta: { title: "Analytics & reports", description: "Revenue, lead conversion, quote acceptance and AI performance, with exportable reports." } },
  { pattern: "/integrations", meta: { title: "Integrations", description: "Connect calendars, email, payments, accounting, communication and lead sources." } },
  { pattern: "/settings", meta: { title: "Business settings", description: "Business profile, team and permissions, subscription and billing, and workspace preferences." } },
  { pattern: "/support/articles/:articleId", meta: { title: "Help article", description: "Step-by-step help for using Axirecode." } },
  { pattern: "/support", meta: { title: "Support center", description: "Search help articles, ask the AI assistant, contact the team and check system status." } },
  { pattern: "/design-system", meta: { title: "Design system", description: "Axirecode components, colors and typography." } },
  { pattern: "/", meta: { title: "Dashboard", description: "Your business at a glance: calls, new leads, appointments, revenue and what needs attention today." } },
]

export const NOT_FOUND_META: PageMeta = { title: "Page not found", description: "This page doesn’t exist or has moved. Head back to your dashboard." }

export function resolveMeta(pathname: string): PageMeta {
  const hit = routeMeta.find((r) => matchPath({ path: r.pattern, end: true }, pathname))
  return hit?.meta ?? NOT_FOUND_META
}
