import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAppSelector } from "@/app/store/hooks"
import { api } from "@/services/api/client"
import { selectToken } from "@/store/slices/auth-slice"
import type { NewReviewRequest, Review, ReviewRequest } from "../types"

/** Token issued by the development demo login (features/authentication/api/dev-login.ts). */
const DEV_DEMO_TOKEN = "dev-token"
const isDemo = (token: string | null) => (import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === "true") && token === DEV_DEMO_TOKEN
const demo = () => import("./demo-data")
export const reviewKeys = { all: ["reviews"] as const, list: ["reviews", "list"] as const, requests: ["reviews", "requests"] as const }

export function useReviews() {
  const token = useAppSelector(selectToken)
  return useQuery({ queryKey: reviewKeys.list, queryFn: async ({ signal }): Promise<Review[]> => (isDemo(token) ? (await demo()).listDemoReviews() : api.get<Review[]>("/reviews", { signal })), staleTime: 15_000 })
}
export function useReviewRequests() {
  const token = useAppSelector(selectToken)
  return useQuery({ queryKey: reviewKeys.requests, queryFn: async ({ signal }): Promise<ReviewRequest[]> => (isDemo(token) ? (await demo()).listDemoRequests() : api.get<ReviewRequest[]>("/review-requests", { signal })), staleTime: 15_000 })
}
export function useRespond() {
  const token = useAppSelector(selectToken)
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (v: { id: string; response: string; send: boolean }) => (isDemo(token) ? (await demo()).respondDemoReview(v.id, v.response, v.send) : api.post<Review>(`/reviews/${encodeURIComponent(v.id)}/response`, { response: v.response, send: v.send })),
    onSuccess: () => qc.invalidateQueries({ queryKey: reviewKeys.all }),
  })
}
export function useQueueRequest() {
  const token = useAppSelector(selectToken)
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (v: NewReviewRequest) => (isDemo(token) ? (await demo()).queueDemoRequest(v) : api.post<ReviewRequest>("/review-requests", v)),
    onSuccess: () => qc.invalidateQueries({ queryKey: reviewKeys.all }),
  })
}

export function useAddReview() {
  const token = useAppSelector(selectToken)
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (v: { customer: string; source: Review["source"]; rating: number; text: string }) => (isDemo(token) ? (await demo()).addDemoReview(v) : api.post<Review>("/reviews", v)),
    onSuccess: () => qc.invalidateQueries({ queryKey: reviewKeys.all }),
  })
}
