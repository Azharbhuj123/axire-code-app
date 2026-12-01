import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

export interface SessionUser {
  id: string
  email: string
  name: string
  role: string
  organizationId: string
  /** Shown in the workspace selector when provided by the API. */
  organization?: { name: string; location?: string; plan?: string }
}

interface AuthState {
  token: string | null
  user: SessionUser | null
}

const TOKEN_KEY = "auth_token"
const USER_KEY = "auth_user"

function read<T>(key: string, parse: (raw: string) => T): T | null {
  try {
    const raw = sessionStorage.getItem(key)
    return raw === null ? null : parse(raw)
  } catch {
    return null
  }
}

// The profile is kept next to the token so a reload still shows the signed-in user's name.
// The token stays the only credential; the API remains the source of truth for who the user is.
const token = read(TOKEN_KEY, (raw) => raw)
const initialState: AuthState = { token, user: token ? read(USER_KEY, (raw) => JSON.parse(raw) as SessionUser) : null }

function write(key: string, value: string | null) {
  try {
    if (value === null) sessionStorage.removeItem(key)
    else sessionStorage.setItem(key, value)
  } catch {
    /* storage unavailable */
  }
}

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    signedIn(state, { payload }: PayloadAction<{ token: string; user: SessionUser }>) {
      state.token = payload.token
      state.user = payload.user
      write(TOKEN_KEY, payload.token)
      write(USER_KEY, JSON.stringify(payload.user))
    },
    signedOut(state) {
      state.token = null
      state.user = null
      write(TOKEN_KEY, null)
      write(USER_KEY, null)
    },
  },
  selectors: {
    selectToken: (s) => s.token,
    selectUser: (s) => s.user,
    selectIsAuthenticated: (s) => s.token !== null,
  },
})

export const { signedIn, signedOut } = authSlice.actions
export const { selectToken, selectUser, selectIsAuthenticated } = authSlice.selectors
export default authSlice.reducer
