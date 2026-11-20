import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAppSelector } from "@/app/store/hooks"
import { ApiError, api } from "@/services/api/client"
import { selectToken } from "@/store/slices/auth-slice"
import type { NewQuoteInput, Quote, QuotesResponse } from "../types"

/** Token issued by the development demo login (features/authentication/api/dev-login.ts). */
const DEV_DEMO_TOKEN = "dev-token"
const isDemo = (token: string | null) => (import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === "true") && token === DEV_DEMO_TOKEN

export const quoteKeys = { all: ["quotes"] as const, list: ["quotes", "list"] as const, detail: (id: string) => ["quotes", "detail", id] as const }

export function useQuotes() {
  const token = useAppSelector(selectToken)
  return useQuery({
    queryKey: quoteKeys.list,
    queryFn: async ({ signal }): Promise<QuotesResponse> => (isDemo(token) ? (await import("./demo-data")).listDemoQuotes() : api.get<QuotesResponse>("/quotations", { signal })),
    staleTime: 15_000,
  })
}

export function useQuote(id: string | undefined) {
  const token = useAppSelector(selectToken)
  return useQuery({
    queryKey: quoteKeys.detail(id ?? ""),
    enabled: Boolean(id),
    queryFn: async ({ signal }): Promise<Quote> => {
      if (isDemo(token)) {
        const found = await (await import("./demo-data")).getDemoQuote(id!)
        if (!found) throw new ApiError(404, "Quotation not found")
        return found
      }
      return api.get<Quote>(`/quotations/${encodeURIComponent(id!)}`, { signal })
    },
  })
}

export function useCreateQuote() {
  const token = useAppSelector(selectToken)
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: NewQuoteInput) => (isDemo(token) ? (await import("./demo-data")).createDemoQuote(input) : api.post<Quote>("/quotations", input)),
    onSuccess: () => qc.invalidateQueries({ queryKey: quoteKeys.all }),
  })
}

export function useUpdateQuote() {
  const token = useAppSelector(selectToken)
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<NewQuoteInput> }) =>
      isDemo(token) ? (await import("./demo-data")).updateDemoQuote(id, patch) : api.patch<Quote>(`/quotations/${encodeURIComponent(id)}`, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: quoteKeys.all }),
  })
}
