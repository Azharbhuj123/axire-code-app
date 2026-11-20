import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useAppSelector } from "@/app/store/hooks"
import { ApiError, api } from "@/services/api/client"
import { selectToken } from "@/store/slices/auth-slice"
import type { Appointment, AppointmentInput, TeamMember } from "../types"

/** Token issued by the development demo login (features/authentication/api/dev-login.ts). */
const DEV_DEMO_TOKEN = "dev-token"
const isDemo = (token: string | null) => (import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === "true") && token === DEV_DEMO_TOKEN

export const calendarKeys = {
  all: ["calendar"] as const,
  range: (from: string, to: string) => ["calendar", "range", from, to] as const,
  detail: (id: string) => ["calendar", "detail", id] as const,
  team: ["calendar", "team"] as const,
}

/** Appointments between two dates (inclusive, YYYY-MM-DD). */
export function useAppointments(from: string, to: string) {
  const token = useAppSelector(selectToken)
  return useQuery({
    queryKey: calendarKeys.range(from, to),
    queryFn: async ({ signal }): Promise<Appointment[]> =>
      isDemo(token) ? (await import("./demo-data")).listDemoAppointments(from, to) : api.get<Appointment[]>("/appointments", { query: { from, to }, signal }),
    staleTime: 15_000,
  })
}

export function useAppointment(id: string | undefined) {
  const token = useAppSelector(selectToken)
  return useQuery({
    queryKey: calendarKeys.detail(id ?? ""),
    enabled: Boolean(id),
    queryFn: async ({ signal }): Promise<Appointment> => {
      if (isDemo(token)) {
        const found = await (await import("./demo-data")).getDemoAppointment(id!)
        if (!found) throw new ApiError(404, "Appointment not found")
        return found
      }
      return api.get<Appointment>(`/appointments/${encodeURIComponent(id!)}`, { signal })
    },
  })
}

export function useTeam() {
  const token = useAppSelector(selectToken)
  return useQuery({
    queryKey: calendarKeys.team,
    queryFn: async ({ signal }): Promise<TeamMember[]> => (isDemo(token) ? (await import("./demo-data")).listDemoTeam() : api.get<TeamMember[]>("/team", { signal })),
    staleTime: 60_000,
  })
}

export function useCreateAppointment() {
  const token = useAppSelector(selectToken)
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: AppointmentInput) => (isDemo(token) ? (await import("./demo-data")).createDemoAppointment(input) : api.post<Appointment>("/appointments", input)),
    onSuccess: () => qc.invalidateQueries({ queryKey: calendarKeys.all }),
  })
}

export function useUpdateAppointment() {
  const token = useAppSelector(selectToken)
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<AppointmentInput> & { status?: Appointment["status"] } }) =>
      isDemo(token) ? (await import("./demo-data")).updateDemoAppointment(id, patch) : api.patch<Appointment>(`/appointments/${encodeURIComponent(id)}`, patch),
    onSuccess: () => qc.invalidateQueries({ queryKey: calendarKeys.all }),
  })
}
