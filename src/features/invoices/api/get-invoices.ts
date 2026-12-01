import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAppSelector } from "@/app/store/hooks"
import { ApiError, api } from "@/services/api/client"
import { selectToken } from "@/store/slices/auth-slice"
import type { Invoice, NewInvoiceInput } from "../types"

/** Token issued by the development demo login (features/authentication/api/dev-login.ts). */
const DEV_DEMO_TOKEN = "dev-token"
const isDemo = (token: string | null) => (import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === "true") && token === DEV_DEMO_TOKEN

export const invoiceKeys = { all: ["invoices"] as const, list: ["invoices", "list"] as const, detail: (id: string) => ["invoices", "detail", id] as const }

export function useInvoices() {
  const token = useAppSelector(selectToken)
  return useQuery({
    queryKey: invoiceKeys.list,
    queryFn: async ({ signal }): Promise<Invoice[]> => (isDemo(token) ? (await import("./demo-data")).listDemoInvoices() : api.get<Invoice[]>("/invoices", { signal })),
    staleTime: 15_000,
  })
}

export function useInvoice(id: string | undefined) {
  const token = useAppSelector(selectToken)
  return useQuery({
    queryKey: invoiceKeys.detail(id ?? ""),
    enabled: Boolean(id),
    queryFn: async ({ signal }): Promise<Invoice> => {
      if (isDemo(token)) return (await import("./demo-data")).getDemoInvoice(id!).catch((e: unknown) => { throw e instanceof ApiError ? e : new ApiError(500, "Couldn’t load the invoice") })
      return api.get<Invoice>(`/invoices/${encodeURIComponent(id!)}`, { signal })
    },
  })
}

function useInvoiceMutation<V>(demo: (v: V) => Promise<Invoice>, real: (v: V) => Promise<Invoice>) {
  const token = useAppSelector(selectToken)
  const qc = useQueryClient()
  return useMutation({ mutationFn: (v: V) => (isDemo(token) ? demo(v) : real(v)), onSuccess: () => qc.invalidateQueries({ queryKey: invoiceKeys.all }) })
}

export const useCreateInvoice = () =>
  useInvoiceMutation<NewInvoiceInput>(
    async (v) => (await import("./demo-data")).createDemoInvoice(v),
    (v) => api.post<Invoice>("/invoices", v),
  )

export const useSetDeposit = () =>
  useInvoiceMutation<{ id: string; depositPercent: number }>(
    async (v) => (await import("./demo-data")).setDemoDeposit(v.id, v.depositPercent),
    (v) => api.patch<Invoice>(`/invoices/${encodeURIComponent(v.id)}`, { depositPercent: v.depositPercent }),
  )

/** Records a simulated payment for a milestone. Stripe isn't connected. */
export const usePayMilestone = () =>
  useInvoiceMutation<{ id: string; kind: "deposit" | "balance" }>(
    async (v) => (await import("./demo-data")).payDemoMilestone(v.id, v.kind),
    (v) => api.post<Invoice>(`/invoices/${encodeURIComponent(v.id)}/payments`, { kind: v.kind }),
  )

export const useRefundPayment = () =>
  useInvoiceMutation<{ invoiceId: string; paymentId: string; reason?: string }>(
    async (v) => (await import("./demo-data")).refundDemoPayment(v.invoiceId, v.paymentId, v.reason),
    (v) => api.post<Invoice>(`/invoices/${encodeURIComponent(v.invoiceId)}/payments/${encodeURIComponent(v.paymentId)}/refund`, { reason: v.reason }),
  )
