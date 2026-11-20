import { useMutation } from "@tanstack/react-query"
import { api } from "@/services/api/client"
import type { SessionUser } from "@/store/slices/auth-slice"
import type { LoginValues } from "../schemas"

export interface LoginResponse {
  token: string
  user: SessionUser
}

export const useLogin = () =>
  useMutation({ mutationFn: (values: LoginValues) => api.post<LoginResponse>("/auth/login", values) })
