import { api, refreshAccessToken } from "./client"
import type { SessionUser } from "@/store/slices/auth-slice"

interface Membership {
  companyId: string
  name: string
  memberStatus: "active" | "invited" | "suspended"
  role: { id: string; name: string }
  permissions: string[]
}
export interface Session {
  token: string
  user: SessionUser
  permissions: string[]
}

/** The person's company: the first one they are an active member of. The API decides what they may see inside it. */
async function sessionFor(token: string, person: { id: string; email: string; fullName: string }): Promise<Session> {
  const mine = await api.get<Membership[]>("/companies/mine", { headers: { Authorization: `Bearer ${token}` } })
  const m = mine.find((c) => c.memberStatus === "active")
  if (!m) throw new Error("Your account is not a member of any company yet. Ask the owner to invite you.")
  return {
    token,
    permissions: m.permissions,
    user: { id: person.id, email: person.email, name: person.fullName, role: m.role.name, organizationId: m.companyId, organization: { name: m.name } },
  }
}

/** Signs in against the API. The refresh cookie is set by the API; the access token is returned to be kept in memory/session storage. */
export async function loginWithApi(values: { email: string; password: string }): Promise<Session> {
  const r = await api.post<{ accessToken: string; user: { id: string; email: string; fullName: string } }>("/auth/login", values)
  return sessionFor(r.accessToken, r.user)
}

/** Picks the session up again after a reload or a restart, from the refresh cookie. Null when there is none. */
export async function restoreSession(): Promise<Session | null> {
  const token = await refreshAccessToken()
  if (!token) return null
  try {
    const me = await api.get<{ id: string; email: string; fullName: string }>("/auth/me", { headers: { Authorization: `Bearer ${token}` } })
    return await sessionFor(token, me)
  } catch {
    return null
  }
}

/** Ends the session on the server (the refresh token is revoked). Never blocks signing out locally. */
export async function logoutFromApi(): Promise<void> {
  try {
    const csrf = await api.get<{ csrfToken: string }>("/auth/csrf")
    await api.post("/auth/logout", undefined, { headers: { "x-csrf-token": csrf.csrfToken } })
  } catch {
    /* the local session is cleared either way */
  }
}
