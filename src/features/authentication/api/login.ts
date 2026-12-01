import { useMutation } from "@tanstack/react-query"
import type { SessionUser } from "@/store/slices/auth-slice"
import type { LoginValues } from "../schemas"
import { loginWithApi } from "@/services/api/session"
import { devLogin } from "./dev-login"

export interface LoginResponse {
  token: string
  user: SessionUser
}

export const useLogin = () =>
  useMutation({ mutationFn: async (values: LoginValues) => {
      if (import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === "true") {
        const dev = devLogin(values)
        if (dev) return dev
      }
      return loginWithApi(values)
    },
  })
