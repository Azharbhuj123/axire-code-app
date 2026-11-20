import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { useAppSelector } from "@/app/store/hooks"
import { api } from "@/services/api/client"
import { selectToken } from "@/store/slices/auth-slice"
import type { CallDetail, CallsPage, CallsQuery } from "../types"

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
      return api.get<CallsPage>("/calls", { query: { ...query }, signal })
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
      return api.get<CallDetail>(`/calls/${encodeURIComponent(id!)}`, { signal })
    },
  })
}
