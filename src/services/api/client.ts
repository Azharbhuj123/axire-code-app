import { env } from "@/app/config/env"
import type { ApiErrorBody } from "@/types/api"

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
let onUnauthorized: UnauthorizedHandler = () => {}

/** Wired once at startup so the client stays independent of the Redux store. */
export function configureApiClient(opts: { getToken: TokenGetter; onUnauthorized: UnauthorizedHandler }) {
  getToken = opts.getToken
  onUnauthorized = opts.onUnauthorized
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

async function request<T>(method: string, path: string, { query, body, headers, responseType = "json", ...init }: RequestOptions = {}): Promise<T> {
  const h = new Headers(headers)
  const token = getToken()
  if (token) h.set("Authorization", `Bearer ${token}`)

  let payload: BodyInit | undefined
  if (body instanceof FormData) {
    payload = body // browser sets multipart boundary
  } else if (body !== undefined) {
    h.set("Content-Type", "application/json")
    payload = JSON.stringify(body)
  }

  let res: Response
  try {
    res = await fetch(buildUrl(path, query), { ...init, method, headers: h, body: payload })
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") throw e
    throw new ApiError(0, "Network error. Check your connection and try again.")
  }

  if (!res.ok) {
    const err: ApiErrorBody | null = await res.json().catch(() => null)
    if (res.status === 401) onUnauthorized()
    throw new ApiError(res.status, err?.message ?? res.statusText ?? "Request failed", err?.errors)
  }

  if (res.status === 204) return undefined as T
  if (responseType === "blob") return res.blob() as Promise<T>
  const type = res.headers.get("content-type") ?? ""
  if (!type.includes("json")) throw new ApiError(res.status, "The server returned an unexpected response.")
  return res.json() as Promise<T>
}

// Pass `signal` (TanStack Query provides one) to support cancellation.
export const api = {
  get: <T>(path: string, o?: RequestOptions) => request<T>("GET", path, o),
  post: <T>(path: string, body?: unknown, o?: RequestOptions) => request<T>("POST", path, { ...o, body }),
  put: <T>(path: string, body?: unknown, o?: RequestOptions) => request<T>("PUT", path, { ...o, body }),
  patch: <T>(path: string, body?: unknown, o?: RequestOptions) => request<T>("PATCH", path, { ...o, body }),
  delete: <T>(path: string, o?: RequestOptions) => request<T>("DELETE", path, o),
}
