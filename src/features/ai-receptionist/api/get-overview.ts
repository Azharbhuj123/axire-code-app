import { useQuery } from "@tanstack/react-query"
import { useAppSelector } from "@/app/store/hooks"
import { api } from "@/services/api/client"
import { selectToken } from "@/store/slices/auth-slice"
import type { AiOverview } from "../types"

/** Token issued by the development demo login (features/authentication/api/dev-login.ts). */
const DEV_DEMO_TOKEN = "dev-token"

export function useAiOverview() {
  const token = useAppSelector(selectToken)
  return useQuery({
    queryKey: ["ai-receptionist", "overview"],
    queryFn: async ({ signal }): Promise<AiOverview> => {
      // Development only: the demo session has no backend, so it gets sample data.
      if ((import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === "true") && token === DEV_DEMO_TOKEN) return (await import("./demo-data")).demoOverview()
      return api.get<AiOverview>("/ai-receptionist/overview", { signal })
    },
    staleTime: 30_000,
    refetchInterval: 60_000,
  })
}
