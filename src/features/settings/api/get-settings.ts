import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAppSelector } from "@/app/store/hooks"
import { api } from "@/services/api/client"
import { selectToken } from "@/store/slices/auth-slice"
import type { BusinessSettings, TeamMember } from "../types"

/** Token issued by the development demo login (features/authentication/api/dev-login.ts). */
const DEV_DEMO_TOKEN = "dev-token"
const isDemo = (token: string | null) => (import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === "true") && token === DEV_DEMO_TOKEN
const demo = () => import("./demo-data")
const key = ["settings"] as const

export function useSettings() {
  const token = useAppSelector(selectToken)
  return useQuery({ queryKey: key, queryFn: async ({ signal }): Promise<BusinessSettings> => (isDemo(token) ? (await demo()).getDemoSettings() : api.get<BusinessSettings>("/settings", { signal })), staleTime: 30_000 })
}
function useSettingsMutation<V>(d: (v: V) => Promise<BusinessSettings>, r: (v: V) => Promise<BusinessSettings>) {
  const token = useAppSelector(selectToken)
  const qc = useQueryClient()
  return useMutation({ mutationFn: (v: V) => (isDemo(token) ? d(v) : r(v)), onSuccess: (data) => qc.setQueryData(key, data) })
}
export const useSaveSettings = () =>
  useSettingsMutation<Partial<Pick<BusinessSettings, "profile" | "preferences">>>(async (v) => (await demo()).saveDemoSettings(v), (v) => api.patch<BusinessSettings>("/settings", v))
export const useSaveMember = () =>
  useSettingsMutation<Omit<TeamMember, "id" | "security"> & { id?: string }>(async (v) => (await demo()).saveDemoMember(v), (v) => (v.id ? api.patch<BusinessSettings>(`/team/${encodeURIComponent(v.id)}`, v) : api.post<BusinessSettings>("/team", v)))
export const useRemoveMember = () =>
  useSettingsMutation<string>(async (id) => (await demo()).removeDemoMember(id), (id) => api.delete<BusinessSettings>(`/team/${encodeURIComponent(id)}`))
