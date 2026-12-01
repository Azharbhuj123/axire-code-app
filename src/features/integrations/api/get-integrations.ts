import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAppSelector } from "@/app/store/hooks"
import { api } from "@/services/api/client"
import { selectToken } from "@/store/slices/auth-slice"
import type { Integration } from "../types"

/** Token issued by the development demo login (features/authentication/api/dev-login.ts). */
const DEV_DEMO_TOKEN = "dev-token"
const isDemo = (token: string | null) => (import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === "true") && token === DEV_DEMO_TOKEN
const demo = () => import("./demo-data")
const key = ["integrations"] as const

export function useIntegrations() {
  const token = useAppSelector(selectToken)
  return useQuery({ queryKey: key, queryFn: async ({ signal }): Promise<Integration[]> => (isDemo(token) ? (await demo()).listDemoIntegrations() : api.get<Integration[]>("/integrations", { signal })), staleTime: 30_000 })
}
export function useSetConnection() {
  const token = useAppSelector(selectToken)
  const qc = useQueryClient()
  return useMutation({
    /** `fields` holds the setup form (secrets included). It goes to the backend once and is never stored in the browser. */
    mutationFn: async (v: { id: string; connect: boolean; account: string; fields?: Record<string, string> }) =>
      isDemo(token) ? (await demo()).setDemoConnection(v.id, v.connect, v.account) : api.post<Integration>(`/integrations/${encodeURIComponent(v.id)}/${v.connect ? "connect" : "disconnect"}`, { fields: v.fields ?? {} }),
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  })
}

/** Starts the provider's OAuth consent flow. With a real backend this returns the provider URL to open. */
export function useStartOAuth() {
  const token = useAppSelector(selectToken)
  return useMutation({
    mutationFn: async (v: { id: string; account: string }): Promise<{ url: string | null }> => (isDemo(token) ? { url: null } : api.post<{ url: string }>(`/integrations/${encodeURIComponent(v.id)}/oauth/start`, { account: v.account, returnTo: window.location.href })),
  })
}

export function useTestConnection() {
  const token = useAppSelector(selectToken)
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => (isDemo(token) ? (await demo()).testDemoConnection(id) : api.post<Integration>(`/integrations/${encodeURIComponent(id)}/test`, {})),
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  })
}

export function useRequestIntegration() {
  const token = useAppSelector(selectToken)
  return useMutation({ mutationFn: async (name: string) => (isDemo(token) ? (await demo()).requestDemoIntegration(name) : api.post<{ ok: boolean }>("/integration-requests", { name })) })
}
