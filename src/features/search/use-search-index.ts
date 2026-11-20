import { useMemo } from "react"
import { useAppointments, useTeam } from "@/features/calendar/api/get-calendar"
import { addDays, fmtShort, todayIn } from "@/features/calendar/dates"
import { useCalls } from "@/features/call-history/api/get-calls"
import { useContracts } from "@/features/contracts/api/get-contracts"
import { useCustomers } from "@/features/customers/api/get-customers"
import { useIntegrations } from "@/features/integrations/api/get-integrations"
import { useInvoices } from "@/features/invoices/api/get-invoices"
import { useJobs } from "@/features/jobs/api/get-jobs"
import { useLeads } from "@/features/leads/api/get-leads"
import { leadStages } from "@/features/leads/types"
import { useQuotes } from "@/features/quotations/api/get-quotes"
import { quoteStatusLabels, quoteTotals } from "@/features/quotations/types"
import { useReviews } from "@/features/reviews/api/get-reviews"
import { useSettings } from "@/features/settings/api/get-settings"
import { articles } from "@/features/support/articles"
import { useTickets } from "@/features/support/api/get-support"
import { useWorkflows } from "@/features/automations/api/get-automations"
import { jobStatusLabels } from "@/features/jobs/types"
import { formatCurrency } from "@/utils/format"
import type { SearchEntry } from "./search-core"

/**
 * Every record the signed-in person can open, built from the same cached queries the pages use.
 * Mounted only while the search is open, so nothing extra loads until it is needed.
 * `query` narrows the one server-paged source (calls).
 */
export function useSearchIndex(query: string) {
  const today = todayIn(Intl.DateTimeFormat().resolvedOptions().timeZone)
  const leads = useLeads()
  const customers = useCustomers({ page: 1, pageSize: 100 })
  const quotes = useQuotes()
  const contracts = useContracts()
  const invoices = useInvoices()
  const jobs = useJobs()
  const appointments = useAppointments(addDays(today, -60), addDays(today, 90))
  const reviews = useReviews()
  const workflows = useWorkflows()
  const integrations = useIntegrations()
  const tickets = useTickets()
  const settings = useSettings()
  const team = useTeam()
  const calls = useCalls({ status: "all", date: "week", source: "all", outcome: "all", search: query.trim(), page: 1, pageSize: 8 })

  const loading = [leads, customers, quotes, contracts, invoices, jobs, appointments, reviews, workflows, integrations, tickets, settings, team].some((q) => q.isLoading)

  const entries = useMemo<SearchEntry[]>(() => {
    const out: SearchEntry[] = []
    for (const l of leads.data?.data ?? []) out.push({ id: `lead:${l.id}`, group: "Leads", label: l.name, hint: `${leadStages.find((s) => s.id === l.stage)?.label ?? ""} · ${l.service}`, icon: "users", keywords: [l.email, l.phone, l.address, l.requirements, l.meta, l.owner], to: `/leads/${l.id}` })
    for (const c of customers.data?.data ?? []) out.push({ id: `cust:${c.id}`, group: "Customers", label: c.name, hint: `${c.email} · ${formatCurrency(c.lifetimeValue)}`, icon: "users", keywords: [c.phone, c.service, ...c.properties.map((p) => `${p.address} ${p.city}`)], to: `/customers/${c.id}` })
    for (const c of calls.data?.data ?? []) out.push({ id: `call:${c.id}`, group: "Calls", label: c.callerName, hint: `${c.phone} · ${c.outcome}`, icon: "phone", keywords: [c.source, query.trim()], to: `/call-history/${c.id}` })
    for (const a of appointments.data ?? []) out.push({ id: `appt:${a.id}`, group: "Appointments", label: `${a.customerName} · ${a.title}`, hint: `${fmtShort(a.date)} · ${a.ownerName}`, icon: "calendar", keywords: [a.address, a.phone, a.email, a.status, a.kind], to: `/calendar/appointments/${a.id}` })
    for (const q of quotes.data?.data ?? []) out.push({ id: `quote:${q.id}`, group: "Quotations", label: `${q.number} · ${q.customerName}`, hint: `${q.project} · ${formatCurrency(quoteTotals(q).total)} · ${quoteStatusLabels[q.status]}`, icon: "document", keywords: [q.customerEmail, q.address, q.description], to: `/quotations?quote=${q.id}` })
    for (const c of contracts.data ?? []) out.push({ id: `contract:${c.id}`, group: "Contracts", label: `${c.number} · ${c.customerName}`, hint: `${c.title} · ${c.status}`, icon: "document", keywords: [c.customerEmail, c.address, c.quoteNumber ?? ""], to: `/contracts?contract=${c.id}` })
    for (const i of invoices.data ?? []) out.push({ id: `inv:${i.id}`, group: "Invoices", label: `${i.number} · ${i.customerName}`, hint: `${i.project} · ${formatCurrency(i.total)}`, icon: "wallet", keywords: [i.address, i.quoteNumber ?? ""], to: `/invoices/${i.id}` })
    for (const j of jobs.data ?? []) out.push({ id: `job:${j.id}`, group: "Jobs", label: `${j.number} · ${j.customerName}`, hint: `${j.project} · ${jobStatusLabels[j.status]}`, icon: "job", keywords: [j.address, j.crew, ...j.team, ...j.tasks.map((t) => t.title)], to: `/jobs/${j.id}` })
    for (const r of reviews.data ?? []) out.push({ id: `review:${r.id}`, group: "Reviews", label: `${r.customer} · ${r.rating} stars`, hint: r.text.slice(0, 70), icon: "star", keywords: [r.source, r.text, r.response], to: "/reviews?tab=feedback" })
    for (const w of workflows.data ?? []) out.push({ id: `wf:${w.id}`, group: "Automations", label: w.name, hint: `Workflow · ${w.status}`, icon: "workflow", keywords: w.steps.map((s) => s.title), to: `/automations?workflow=${w.id}` })
    for (const x of integrations.data ?? []) out.push({ id: `int:${x.id}`, group: "Integrations", label: x.name, hint: x.connected ? "Connected" : "Not connected", icon: x.icon, keywords: [x.description, x.category], to: "/integrations" })
    for (const m of settings.data?.team ?? []) out.push({ id: `team:${m.id}`, group: "Team", label: m.name, hint: `${m.role} · ${m.email}`, icon: "users", keywords: [m.security], to: "/settings?tab=team" })
    for (const m of team.data ?? []) if (!(settings.data?.team ?? []).some((x) => x.name === m.name)) out.push({ id: `crew:${m.id}`, group: "Team", label: m.name, hint: `${m.status} · ${m.capacity}`, icon: "users", keywords: [], to: "/calendar/team" })
    for (const t of tickets.data ?? []) out.push({ id: `ticket:${t.id}`, group: "Support", label: `${t.id} · ${t.subject}`, hint: `${t.category} · ${t.status}`, icon: "mail", keywords: t.replies.map((r) => r.text), to: "/support?tab=requests" })
    for (const a of articles) out.push({ id: `help:${a.id}`, group: "Help articles", label: a.title, hint: a.category, icon: "document", keywords: [a.summary, ...a.keywords], to: `/support/articles/${a.id}` })
    return out
  }, [leads.data, customers.data, calls.data, appointments.data, quotes.data, contracts.data, invoices.data, jobs.data, reviews.data, workflows.data, integrations.data, settings.data, team.data, tickets.data, query])

  return { entries, loading }
}
