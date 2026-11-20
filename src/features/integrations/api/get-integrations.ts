import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAppSelector } from "@/app/store/hooks"
import { api } from "@/services/api/client"
import { selectToken } from "@/store/slices/auth-slice"
import type { Integration } from "../types"

/** Token issued by the development demo login (features/authentication/api/dev-login.ts). */
const DEV_DEMO_TOKEN = "dev-token"
const isDemo = (token: string | null) => import.meta.env.DEV && token === DEV_DEMO_TOKEN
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
    mutationFn: async (v: { id: string; connect: boolean; account: string }) => (isDemo(token) ? (await demo()).setDemoConnection(v.id, v.connect, v.account) : api.post<Integration>(`/integrations/${encodeURIComponent(v.id)}/${v.connect ? "connect" : "disconnect"}`, { account: v.account })),
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  })
}
export function useRequestIntegration() {
  const token = useAppSelector(selectToken)
  return useMutation({ mutationFn: async (name: string) => (isDemo(token) ? (await demo()).requestDemoIntegration(name) : api.post<{ ok: boolean }>("/integration-requests", { name })) })
}
