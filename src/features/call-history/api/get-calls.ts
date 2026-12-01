import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { useAppSelector } from "@/app/store/hooks"
import { api } from "@/services/api/client"
import { selectToken } from "@/store/slices/auth-slice"
import type { CallDetail, CallRecord, CallsPage, CallsQuery, CallsSummary, TranscriptLine } from "../types"

/** What the API sends for a call (see GET /calls in the API docs). */
interface ApiCall {
  id: string
  direction: "inbound" | "outbound"
  status: "ringing" | "in_progress" | "completed" | "missed" | "failed"
  from: string | null
  to: string | null
  contact: { id: string; displayName: string } | null
  leadId: string | null
  startedAt: string | null
  durationSeconds: number | null
  endedReason: string | null
  summary: string | null
  createdAt: string
  recording: { status: "none" | "pending" | "stored" | "failed"; fileId: string | null }
}
interface ApiCallDetail extends ApiCall {
  transcript: string | null
  messages: { role: "caller" | "agent"; text: string; at: number | null }[]
  analysis: { structuredData?: Record<string, unknown>; successEvaluation?: string | null }
}
interface ApiOverview {
  calls: { total: { value: number }; answered: { value: number }; missed: { value: number }; averageDurationSeconds: { value: number } }
  leads: { qualified: { value: number } }
}

const customerNumber = (c: ApiCall) => (c.direction === "inbound" ? c.from : c.to) ?? ""
const toRecord = (c: ApiCall): CallRecord => ({
  id: c.id,
  callerName: c.contact?.displayName ?? (customerNumber(c) || "Unknown caller"),
  phone: customerNumber(c),
  startedAt: c.startedAt ?? c.createdAt,
  durationSeconds: c.durationSeconds ?? 0,
  handledBy: c.status === "missed" || c.status === "failed" ? "missed" : "ai",
  source: c.direction === "outbound" ? "Outbound AI call" : "AI receptionist",
  outcome: c.status === "missed" ? "Callback needed" : c.status === "failed" ? "Call failed" : c.leadId ? "Lead created" : c.status === "completed" ? "Information given" : "In progress",
  recording: c.recording.status === "stored" ? "available" : "none",
})
const mmss = (s: number | null) => `${String(Math.floor((s ?? 0) / 60)).padStart(2, "0")}:${String(Math.round((s ?? 0) % 60)).padStart(2, "0")}`
const text = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : "")

/** The period a date filter means, as the API wants it (ISO times). */
function rangeFor(date: CallsQuery["date"], now = new Date()) {
  const start = new Date(now)
  start.setHours(0, 0, 0, 0)
  if (date === "today") return { from: start, until: now }
  if (date === "yesterday") return { from: new Date(start.getTime() - 86_400_000), until: new Date(start.getTime() - 1) }
  return { from: new Date(start.getTime() - 6 * 86_400_000), until: now }
}

const EMPTY_SUMMARY: CallsSummary = { total: 0, aiAnswered: 0, escalated: 0, missed: 0, averageDurationSeconds: 0, leadsQualified: 0 }

async function fetchCalls(query: CallsQuery, signal?: AbortSignal): Promise<CallsPage> {
  const { from, until } = rangeFor(query.date)
  // Calls that were handed to a person are not tracked yet, so that tab is honestly empty.
  const status = query.status === "ai" ? "completed" : query.status === "missed" ? "missed" : undefined
  const [list, overview] = await Promise.all([
    query.status === "owner"
      ? Promise.resolve({ items: [] as ApiCall[], meta: { page: 1, limit: query.pageSize, total: 0 } })
      : api.page<ApiCall>("/calls", { query: { status, q: query.search || undefined, from: from.toISOString(), until: until.toISOString(), page: query.page, limit: query.pageSize }, signal }),
    api.get<ApiOverview>("/analytics/overview", { query: { from: from.toISOString(), until: until.toISOString() }, signal }).catch(() => null),
  ])
  const o = overview
  const summary: CallsSummary = o
    ? { total: o.calls.total.value, aiAnswered: o.calls.answered.value, escalated: 0, missed: o.calls.missed.value, averageDurationSeconds: Math.round(o.calls.averageDurationSeconds.value), leadsQualified: o.leads.qualified.value }
    : EMPTY_SUMMARY
  return { data: list.items.map(toRecord), total: list.meta.total, summary }
}

async function fetchCall(id: string, signal?: AbortSignal): Promise<CallDetail> {
  const c = await api.get<ApiCallDetail>(`/calls/${encodeURIComponent(id)}`, { signal })
  const d = c.analysis?.structuredData ?? {}
  const transcript: TranscriptLine[] = c.messages.map((m) => ({ at: mmss(m.at), speaker: m.role === "agent" ? "ai" : "caller", text: m.text }))
  return {
    ...toRecord(c),
    agentName: "AI receptionist",
    summary: {
      headline: text(d.serviceNeeded) || (c.status === "missed" ? "Missed call" : "Call summary"),
      body: c.summary ?? "No summary was made for this call.",
      service: text(d.serviceNeeded) || "Not stated",
      urgency: text(d.urgency) || "Normal",
      property: text(d.propertyAddress) || "Not stated",
      nextAction: text(d.preferredTime) ? `Visit wanted: ${text(d.preferredTime)}` : c.status === "missed" ? "Call back" : c.leadId ? "Follow the lead" : "None",
    },
    transcript,
  }
}


/** Token issued by the development demo login (features/authentication/api/dev-login.ts). */
const DEV_DEMO_TOKEN = "dev-token"

export const callKeys = {
  list: (q: CallsQuery) => ["calls", "list", q] as const,
  detail: (id: string) => ["calls", "detail", id] as const,
}

export function useCalls(query: CallsQuery) {
  const token = useAppSelector(selectToken)
  return useQuery({
    queryKey: callKeys.list(query),
    queryFn: async ({ signal }): Promise<CallsPage> => {
      // Development only: the demo session has no backend, so it gets sample data.
      if ((import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === "true") && token === DEV_DEMO_TOKEN) return (await import("./demo-data")).queryDemoCalls(query)
      return fetchCalls(query, signal)
    },
    // Keep the previous page on screen while the next one loads.
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  })
}

export function useCall(id: string | undefined) {
  const token = useAppSelector(selectToken)
  return useQuery({
    queryKey: callKeys.detail(id ?? ""),
    enabled: Boolean(id),
    queryFn: async ({ signal }): Promise<CallDetail> => {
      if ((import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === "true") && token === DEV_DEMO_TOKEN) {
        const call = (await import("./demo-data")).getDemoCall(id!)
        if (!call) throw new (await import("@/services/api/client")).ApiError(404, "Call not found")
        return call
      }
      return fetchCall(id!, signal)
    },
  })
}
