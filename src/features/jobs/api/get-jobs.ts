import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAppSelector } from "@/app/store/hooks"
import { api } from "@/services/api/client"
import { selectToken } from "@/store/slices/auth-slice"
import type { Job, JobStatus, NewJobInput, TaskInput } from "../types"

/** Token issued by the development demo login (features/authentication/api/dev-login.ts). */
const DEV_DEMO_TOKEN = "dev-token"
const isDemo = (token: string | null) => (import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === "true") && token === DEV_DEMO_TOKEN

export const jobKeys = { all: ["jobs"] as const, list: ["jobs", "list"] as const, detail: (id: string) => ["jobs", "detail", id] as const }

export function useJobs() {
  const token = useAppSelector(selectToken)
  return useQuery({
    queryKey: jobKeys.list,
    queryFn: async ({ signal }): Promise<Job[]> => (isDemo(token) ? (await import("./demo-data")).listDemoJobs() : api.get<Job[]>("/jobs", { signal })),
    staleTime: 15_000,
  })
}

export function useJob(id: string | undefined) {
  const token = useAppSelector(selectToken)
  return useQuery({
    queryKey: jobKeys.detail(id ?? ""),
    enabled: Boolean(id),
    queryFn: async ({ signal }): Promise<Job> => (isDemo(token) ? (await import("./demo-data")).getDemoJob(id!) : api.get<Job>(`/jobs/${encodeURIComponent(id!)}`, { signal })),
  })
}

function useJobMutation<V>(demo: (v: V) => Promise<Job>, real: (v: V) => Promise<Job>) {
  const token = useAppSelector(selectToken)
  const qc = useQueryClient()
  return useMutation({ mutationFn: (v: V) => (isDemo(token) ? demo(v) : real(v)), onSuccess: () => qc.invalidateQueries({ queryKey: jobKeys.all }) })
}

export const useCreateJob = () =>
  useJobMutation<NewJobInput>(
    async (v) => (await import("./demo-data")).createDemoJob(v),
    (v) => api.post<Job>("/jobs", v),
  )

export const useToggleTask = () =>
  useJobMutation<{ jobId: string; taskId: string }>(
    async (v) => (await import("./demo-data")).toggleDemoTask(v.jobId, v.taskId),
    (v) => api.post<Job>(`/jobs/${encodeURIComponent(v.jobId)}/tasks/${encodeURIComponent(v.taskId)}/toggle`, {}),
  )

export const useSetJobStatus = () =>
  useJobMutation<{ jobId: string; status: JobStatus }>(
    async (v) => (await import("./demo-data")).setDemoJobStatus(v.jobId, v.status),
    (v) => api.patch<Job>(`/jobs/${encodeURIComponent(v.jobId)}`, { status: v.status }),
  )

export const useAddTask = () =>
  useJobMutation<{ jobId: string; input: TaskInput }>(
    async (v) => (await import("./demo-data")).addDemoTask(v.jobId, v.input),
    (v) => api.post<Job>(`/jobs/${encodeURIComponent(v.jobId)}/tasks`, v.input),
  )

export const useUpdateTask = () =>
  useJobMutation<{ jobId: string; taskId: string; patch: Partial<TaskInput> }>(
    async (v) => (await import("./demo-data")).updateDemoTask(v.jobId, v.taskId, v.patch),
    (v) => api.patch<Job>(`/jobs/${encodeURIComponent(v.jobId)}/tasks/${encodeURIComponent(v.taskId)}`, v.patch),
  )

export const useDeleteTask = () =>
  useJobMutation<{ jobId: string; taskId: string }>(
    async (v) => (await import("./demo-data")).deleteDemoTask(v.jobId, v.taskId),
    (v) => api.delete<Job>(`/jobs/${encodeURIComponent(v.jobId)}/tasks/${encodeURIComponent(v.taskId)}`),
  )
