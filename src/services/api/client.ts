import { env } from "@/app/config/env"

export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors?: Record<string, string[]>

  constructor(status: number, message: string, fieldErrors?: Record<string, string[]>) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

type Query = Record<string, string | number | boolean | null | undefined>

export interface RequestOptions extends Omit<RequestInit, "body" | "method"> {
  /** "json" (default) fails if the server answers with something else, e.g. an HTML error page. Use "blob" for downloads. */
  responseType?: "json" | "blob"
  query?: Query
  body?: unknown
}

type TokenGetter = () => string | null
type UnauthorizedHandler = () => void

let getToken: TokenGetter = () => null
let getCompanyId: () => string | null = () => null
let onToken: (token: string) => void = () => {}
let onUnauthorized: UnauthorizedHandler = () => {}

/** Wired once at startup so the client stays independent of the Redux store. */
export function configureApiClient(opts: {
  getToken: TokenGetter
  getCompanyId?: () => string | null
  /** Called with a new access token after a silent refresh. */
  onToken?: (token: string) => void
  onUnauthorized: UnauthorizedHandler
}) {
  getToken = opts.getToken
  getCompanyId = opts.getCompanyId ?? (() => null)
  onToken = opts.onToken ?? (() => {})
  onUnauthorized = opts.onUnauthorized
}

/** What the API wraps every answer in. */
export interface PageMeta {
  page: number
  limit: number
  total: number
}
interface Envelope<T> {
  success?: boolean
  message?: string
  data?: T
  meta?: PageMeta
  error?: { code?: string; details?: { field?: string; message: string }[] }
}

function buildUrl(path: string, query?: Query) {
  const url = new URL(env.apiBaseUrl + path, window.location.origin)
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v))
    }
  }
  return url.toString()
}

/**
 * Gets a new access token with the refresh cookie (the API keeps it httpOnly), once at a time: requests that fail together share one refresh.
 * Returns null when there is no valid session, which means the person has to sign in again.
 */
let refreshing: Promise<string | null> | null = null
export function refreshAccessToken(): Promise<string | null> {
  refreshing ??= (async () => {
    try {
      const csrf = await fetch(buildUrl("/auth/csrf"), { credentials: "include" })
      const csrfToken = ((await csrf.json()) as Envelope<{ csrfToken: string }>).data?.csrfToken
      if (!csrf.ok || !csrfToken) return null
      const res = await fetch(buildUrl("/auth/refresh"), { method: "POST", credentials: "include", headers: { "x-csrf-token": csrfToken } })
      if (!res.ok) return null
      const token = ((await res.json()) as Envelope<{ accessToken: string }>).data?.accessToken
      if (!token) return null
      onToken(token)
      return token
    } catch {
      return null
    } finally {
      refreshing = null
    }
  })()
  return refreshing
}

async function send(method: string, path: string, { query, body, headers, ...init }: RequestOptions, token: string | null): Promise<Response> {
  const h = new Headers(headers)
  if (token) h.set("Authorization", `Bearer ${token}`)
  const companyId = getCompanyId()
  if (companyId) h.set("X-Company-Id", companyId)
  let payload: BodyInit | undefined
  if (body instanceof FormData) {
    payload = body // browser sets multipart boundary
  } else if (body !== undefined) {
    h.set("Content-Type", "application/json")
    payload = JSON.stringify(body)
  }
  try {
    return await fetch(buildUrl(path, query), { ...init, method, headers: h, body: payload, credentials: "include" })
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") throw e
    throw new ApiError(0, "Network error. Check your connection and try again.")
  }
}

async function raw(method: string, path: string, options: RequestOptions = {}): Promise<{ res: Response; json: Envelope<unknown> | null }> {
  let res = await send(method, path, options, getToken())
  // An expired access token is renewed silently, once, and the request is made again.
  if (res.status === 401 && !path.startsWith("/auth/")) {
    const token = await refreshAccessToken()
    if (token) res = await send(method, path, options, token)
  }
  if (!res.ok) {
    const err: Envelope<never> | null = await res.json().catch(() => null)
    if (res.status === 401) onUnauthorized()
    const fieldErrors: Record<string, string[]> = {}
    for (const d of err?.error?.details ?? []) if (d.field) (fieldErrors[d.field] ??= []).push(d.message)
    throw new ApiError(res.status, err?.message ?? res.statusText ?? "Request failed", Object.keys(fieldErrors).length ? fieldErrors : undefined)
  }
  return { res, json: null }
}

async function request<T>(method: string, path: string, { responseType = "json", ...options }: RequestOptions = {}): Promise<T> {
  const { res } = await raw(method, path, options)
  if (res.status === 204) return undefined as T
  if (responseType === "blob") return res.blob() as Promise<T>
  const type = res.headers.get("content-type") ?? ""
  if (!type.includes("json")) throw new ApiError(res.status, "The server returned an unexpected response.")
  const body = (await res.json()) as Envelope<T>
  return body.data as T
}

/** A list: the rows and the paging numbers the API sent with them. */
async function page<T>(path: string, options: RequestOptions = {}): Promise<{ items: T[]; meta: PageMeta }> {
  const { res } = await raw("GET", path, options)
  const body = (await res.json()) as Envelope<T[]>
  return { items: body.data ?? [], meta: body.meta ?? { page: 1, limit: body.data?.length ?? 0, total: body.data?.length ?? 0 } }
}

// Pass `signal` (TanStack Query provides one) to support cancellation.
export const api = {
  page,
  get: <T>(path: string, o?: RequestOptions) => request<T>("GET", path, o),
  post: <T>(path: string, body?: unknown, o?: RequestOptions) => request<T>("POST", path, { ...o, body }),
  put: <T>(path: string, body?: unknown, o?: RequestOptions) => request<T>("PUT", path, { ...o, body }),
  patch: <T>(path: string, body?: unknown, o?: RequestOptions) => request<T>("PATCH", path, { ...o, body }),
  delete: <T>(path: string, o?: RequestOptions) => request<T>("DELETE", path, o),
}
