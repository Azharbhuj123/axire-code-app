import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAppSelector } from "@/app/store/hooks"
import { ApiError, api } from "@/services/api/client"
import { selectToken } from "@/store/slices/auth-slice"
import { localAnswer, type ChatMessage } from "../assistant"
import type { NewTicketInput, Ticket } from "../types"

/** Token issued by the development demo login (features/authentication/api/dev-login.ts). */
const DEV_DEMO_TOKEN = "dev-token"
const isDemo = (token: string | null) => (import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === "true") && token === DEV_DEMO_TOKEN
const demo = () => import("./demo-data")
const key = ["support", "tickets"] as const

export function useTickets() {
  const token = useAppSelector(selectToken)
  return useQuery({ queryKey: key, queryFn: async ({ signal }): Promise<Ticket[]> => (isDemo(token) ? (await demo()).listDemoTickets() : api.get<Ticket[]>("/support/tickets", { signal })), staleTime: 30_000 })
}
function useTicketMutation<V>(d: (v: V) => Promise<Ticket>, r: (v: V) => Promise<Ticket>) {
  const token = useAppSelector(selectToken)
  const qc = useQueryClient()
  return useMutation({ mutationFn: (v: V) => (isDemo(token) ? d(v) : r(v)), onSuccess: () => qc.invalidateQueries({ queryKey: key }) })
}
export const useCreateTicket = () => useTicketMutation<NewTicketInput>(async (v) => (await demo()).createDemoTicket(v), (v) => api.post<Ticket>("/support/tickets", v))
export const useReplyTicket = () => useTicketMutation<{ id: string; text: string }>(async (v) => (await demo()).replyDemoTicket(v.id, v.text), (v) => api.post<Ticket>(`/support/tickets/${encodeURIComponent(v.id)}/replies`, { text: v.text }))
export const useResolveTicket = () => useTicketMutation<string>(async (id) => (await demo()).resolveDemoTicket(id), (id) => api.post<Ticket>(`/support/tickets/${encodeURIComponent(id)}/resolve`, {}))

/**
 * Asks the assistant. In the demo (and when the server has no assistant yet) the answer is built from the
 * help articles in the browser; with a backend, POST /support/chat answers with a model grounded in them.
 */
export function useAskAssistant() {
  const token = useAppSelector(selectToken)
  return useMutation({
    mutationFn: async (v: { question: string; history: ChatMessage[]; page: string }): Promise<ChatMessage> => {
      await new Promise((r) => setTimeout(r, 450))
      if (isDemo(token)) return localAnswer(v.question)
      try {
        const res = await api.post<{ reply: string; sources?: string[]; handoff?: boolean }>("/support/chat", { messages: v.history.slice(-10).map(({ role, text }) => ({ role, text })), page: v.page })
        return { id: Math.random().toString(36).slice(2, 10), role: "assistant", text: res.reply, sources: res.sources, handoff: res.handoff }
      } catch (e) {
        if (e instanceof ApiError && (e.status === 404 || e.status >= 500)) return localAnswer(v.question)
        throw e
      }
    },
  })
}
