import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAppSelector } from "@/app/store/hooks"
import { ApiError, api } from "@/services/api/client"
import { selectToken } from "@/store/slices/auth-slice"
import type { Contract, ContractAction, NewContractInput } from "../types"

/** Token issued by the development demo login (features/authentication/api/dev-login.ts). */
const DEV_DEMO_TOKEN = "dev-token"
const isDemo = (token: string | null) => (import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === "true") && token === DEV_DEMO_TOKEN

export const contractKeys = { all: ["contracts"] as const, list: ["contracts", "list"] as const, detail: (id: string) => ["contracts", "detail", id] as const }

export function useContracts() {
  const token = useAppSelector(selectToken)
  return useQuery({
    queryKey: contractKeys.list,
    queryFn: async ({ signal }): Promise<Contract[]> => (isDemo(token) ? (await import("./demo-data")).listDemoContracts() : api.get<Contract[]>("/contracts", { signal })),
    staleTime: 15_000,
  })
}

export function useContract(id: string | undefined) {
  const token = useAppSelector(selectToken)
  return useQuery({
    queryKey: contractKeys.detail(id ?? ""),
    enabled: Boolean(id),
    queryFn: async ({ signal }): Promise<Contract> => {
      if (isDemo(token)) {
        const found = await (await import("./demo-data")).getDemoContract(id!)
        if (!found) throw new ApiError(404, "Contract not found")
        return found
      }
      return api.get<Contract>(`/contracts/${encodeURIComponent(id!)}`, { signal })
    },
  })
}

export function useCreateContract() {
  const token = useAppSelector(selectToken)
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: NewContractInput) => (isDemo(token) ? (await import("./demo-data")).createDemoContract(input) : api.post<Contract>("/contracts", input)),
    onSuccess: () => qc.invalidateQueries({ queryKey: contractKeys.all }),
  })
}

/** Send, remind or sign. */
export function useContractAction() {
  const token = useAppSelector(selectToken)
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, action, name }: { id: string; action: ContractAction; name?: string }) =>
      isDemo(token) ? (await import("./demo-data")).actDemoContract(id, action, { name }) : api.post<Contract>(`/contracts/${encodeURIComponent(id)}/${action}`, { name }),
    onSuccess: () => qc.invalidateQueries({ queryKey: contractKeys.all }),
  })
}
