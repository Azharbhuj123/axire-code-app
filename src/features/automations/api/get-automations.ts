import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAppSelector } from "@/app/store/hooks"
import { api } from "@/services/api/client"
import { selectToken } from "@/store/slices/auth-slice"
import type { FollowUp, Workflow, WorkflowRun } from "../types"

/** Token issued by the development demo login (features/authentication/api/dev-login.ts). */
const DEV_DEMO_TOKEN = "dev-token"
const isDemo = (token: string | null) => (import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === "true") && token === DEV_DEMO_TOKEN
const demo = () => import("./demo-data")

export const automationKeys = { all: ["automations"] as const, workflows: ["automations", "workflows"] as const, runs: ["automations", "runs"] as const, run: (id: string) => ["automations", "run", id] as const, followUps: ["automations", "follow-ups"] as const }

export function useWorkflows() {
  const token = useAppSelector(selectToken)
  return useQuery({ queryKey: automationKeys.workflows, queryFn: async ({ signal }): Promise<Workflow[]> => (isDemo(token) ? (await demo()).listDemoWorkflows() : api.get<Workflow[]>("/workflows", { signal })), staleTime: 15_000 })
}
export function useRuns() {
  const token = useAppSelector(selectToken)
  return useQuery({ queryKey: automationKeys.runs, queryFn: async ({ signal }): Promise<WorkflowRun[]> => (isDemo(token) ? (await demo()).listDemoRuns() : api.get<WorkflowRun[]>("/workflow-runs", { signal })) })
}
export function useRun(id: string | undefined) {
  const token = useAppSelector(selectToken)
  return useQuery({ queryKey: automationKeys.run(id ?? ""), enabled: Boolean(id), queryFn: async ({ signal }): Promise<WorkflowRun> => (isDemo(token) ? (await demo()).getDemoRun(id!) : api.get<WorkflowRun>(`/workflow-runs/${encodeURIComponent(id!)}`, { signal })) })
}
export function useFollowUps() {
  const token = useAppSelector(selectToken)
  return useQuery({ queryKey: automationKeys.followUps, queryFn: async ({ signal }): Promise<FollowUp[]> => (isDemo(token) ? (await demo()).listDemoFollowUps() : api.get<FollowUp[]>("/follow-ups", { signal })) })
}

function useAutomationMutation<V, R>(fn: (v: V, d: boolean) => Promise<R>) {
  const token = useAppSelector(selectToken)
  const qc = useQueryClient()
  return useMutation({ mutationFn: (v: V) => fn(v, isDemo(token)), onSuccess: () => qc.invalidateQueries({ queryKey: automationKeys.all }) })
}
export const useSaveWorkflow = () =>
  useAutomationMutation<{ id: string; patch: Partial<Pick<Workflow, "status" | "steps" | "name">> }, Workflow>(async (v, d) => (d ? (await demo()).saveDemoWorkflow(v.id, v.patch) : api.patch<Workflow>(`/workflows/${encodeURIComponent(v.id)}`, v.patch)))
export const useRunWorkflow = () => useAutomationMutation<string, WorkflowRun>(async (id, d) => (d ? (await demo()).runDemoWorkflow(id) : api.post<WorkflowRun>(`/workflows/${encodeURIComponent(id)}/runs`, {})))
export const useCancelFollowUp = () => useAutomationMutation<string, FollowUp>(async (id, d) => (d ? (await demo()).cancelDemoFollowUp(id) : api.post<FollowUp>(`/follow-ups/${encodeURIComponent(id)}/cancel`, {})))
