import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { useAppSelector } from "@/app/store/hooks"
import { api } from "@/services/api/client"
import { selectToken } from "@/store/slices/auth-slice"
import type { AnalyticsData, AnalyticsRange } from "../types"

/** Token issued by the development demo login (features/authentication/api/dev-login.ts). */
const DEV_DEMO_TOKEN = "dev-token"

export function useAnalytics(range: AnalyticsRange) {
  const token = useAppSelector(selectToken)
  return useQuery({
    queryKey: ["analytics", range],
    queryFn: async ({ signal }): Promise<AnalyticsData> => ((import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === "true") && token === DEV_DEMO_TOKEN ? (await import("./demo-data")).getDemoAnalytics(range) : api.get<AnalyticsData>("/analytics", { query: { range }, signal })),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })
}
