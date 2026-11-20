import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAppSelector } from "@/app/store/hooks"
import { ApiError, api } from "@/services/api/client"
import { selectToken } from "@/store/slices/auth-slice"
import type { Lead, LeadsResponse, LeadStage, NewLeadInput } from "../types"

/** Token issued by the development demo login (features/authentication/api/dev-login.ts). */
const DEV_DEMO_TOKEN = "dev-token"

export const leadKeys = { all: ["leads"] as const, list: ["leads", "list"] as const, detail: (id: string) => ["leads", "detail", id] as const }

const isDemo = (token: string | null) => (import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === "true") && token === DEV_DEMO_TOKEN

export function useLeads() {
  const token = useAppSelector(selectToken)
  return useQuery({
    queryKey: leadKeys.list,
    queryFn: async ({ signal }): Promise<LeadsResponse> => (isDemo(token) ? (await import("./demo-data")).listDemoLeads() : api.get<LeadsResponse>("/leads", { signal })),
    staleTime: 15_000,
  })
}

export function useLead(id: string | undefined) {
  const token = useAppSelector(selectToken)
  return useQuery({
    queryKey: leadKeys.detail(id ?? ""),
    enabled: Boolean(id),
    queryFn: async ({ signal }): Promise<Lead> => {
      if (isDemo(token)) {
        const found = (await import("./demo-data")).getDemoLead(id!)
        if (!found) throw new ApiError(404, "Lead not found")
        return found
      }
      return api.get<Lead>(`/leads/${encodeURIComponent(id!)}`, { signal })
    },
  })
}

/** Moves a lead to another stage. The board updates immediately and rolls back if the request fails. */
export function useMoveLead() {
  const token = useAppSelector(selectToken)
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, stage }: { id: string; stage: LeadStage }) =>
      isDemo(token) ? (await import("./demo-data")).moveDemoLead(id, stage) : api.patch<Lead>(`/leads/${encodeURIComponent(id)}`, { stage }),
    onMutate: async ({ id, stage }) => {
      await qc.cancelQueries({ queryKey: leadKeys.list })
      const previous = qc.getQueryData<LeadsResponse>(leadKeys.list)
      if (previous) qc.setQueryData<LeadsResponse>(leadKeys.list, { ...previous, data: previous.data.map((l) => (l.id === id ? { ...l, stage } : l)) })
      return { previous }
    },
    onError: (_e, _v, ctx) => ctx?.previous && qc.setQueryData(leadKeys.list, ctx.previous),
    onSettled: () => qc.invalidateQueries({ queryKey: leadKeys.all }),
  })
}

export function useCreateLead() {
  const token = useAppSelector(selectToken)
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: NewLeadInput) => (isDemo(token) ? (await import("./demo-data")).addDemoLead(input) : api.post<Lead>("/leads", input)),
    onSuccess: () => qc.invalidateQueries({ queryKey: leadKeys.all }),
  })
}
