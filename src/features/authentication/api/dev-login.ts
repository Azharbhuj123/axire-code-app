import type { LoginResponse } from "./login"
import type { LoginValues } from "../schemas"

export const DEV_CREDENTIALS = { email: "demo@axirecode.com", password: "Demo@12345" } as const

/**
 * Development-only stand-in for POST /auth/login while no backend exists.
 * Only reachable when `import.meta.env.DEV` is true, so production builds
 * tree-shake it out and always call the real API.
 */
export function devLogin(values: LoginValues): LoginResponse | null {
  if (values.email !== DEV_CREDENTIALS.email || values.password !== DEV_CREDENTIALS.password) return null
  return {
    token: "dev-token",
    user: {
      id: "dev-user",
      email: DEV_CREDENTIALS.email,
      name: "Alex Morgan",
      role: "owner",
      organizationId: "dev-org",
      organization: { name: "Evergreen Home Services", location: "Austin, TX", plan: "Growth" },
    },
  }
}
