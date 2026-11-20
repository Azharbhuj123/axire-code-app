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

function readToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

const initialState: AuthState = { token: readToken(), user: null }

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    signedIn(state, { payload }: PayloadAction<{ token: string; user: SessionUser }>) {
      state.token = payload.token
      state.user = payload.user
      try {
        sessionStorage.setItem(TOKEN_KEY, payload.token)
      } catch {
        /* storage unavailable */
      }
    },
    signedOut(state) {
      state.token = null
      state.user = null
      try {
        sessionStorage.removeItem(TOKEN_KEY)
      } catch {
        /* storage unavailable */
      }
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
