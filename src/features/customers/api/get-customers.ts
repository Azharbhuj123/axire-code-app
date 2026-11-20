import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAppSelector } from "@/app/store/hooks"
import { ApiError, api } from "@/services/api/client"
import { selectToken } from "@/store/slices/auth-slice"
import type { Customer, CustomersPage, CustomersQuery, NewCustomerInput } from "../types"

/** Token issued by the development demo login (features/authentication/api/dev-login.ts). */
const DEV_DEMO_TOKEN = "dev-token"
const isDemo = (token: string | null) => (import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === "true") && token === DEV_DEMO_TOKEN

export const customerKeys = { all: ["customers"] as const, list: (q: CustomersQuery) => ["customers", "list", q] as const, detail: (id: string) => ["customers", "detail", id] as const }

export function useCustomers(query: CustomersQuery) {
  const token = useAppSelector(selectToken)
  return useQuery({
    queryKey: customerKeys.list(query),
    queryFn: async ({ signal }): Promise<CustomersPage> =>
      isDemo(token) ? (await import("./demo-data")).queryDemoCustomers(query) : api.get<CustomersPage>("/customers", { query: { ...query }, signal }),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  })
}

export function useCustomer(id: string | undefined) {
  const token = useAppSelector(selectToken)
  return useQuery({
    queryKey: customerKeys.detail(id ?? ""),
    enabled: Boolean(id),
    queryFn: async ({ signal }): Promise<Customer> => {
      if (isDemo(token)) {
        const found = await (await import("./demo-data")).getDemoCustomer(id!)
        if (!found) throw new ApiError(404, "Customer not found")
        return found
      }
      return api.get<Customer>(`/customers/${encodeURIComponent(id!)}`, { signal })
    },
  })
}

export function useCreateCustomer() {
  const token = useAppSelector(selectToken)
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: NewCustomerInput) => (isDemo(token) ? (await import("./demo-data")).addDemoCustomer(input) : api.post<Customer>("/customers", input)),
    onSuccess: () => qc.invalidateQueries({ queryKey: customerKeys.all }),
  })
}
