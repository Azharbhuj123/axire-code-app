import { configureStore } from "@reduxjs/toolkit"
import auth from "@/store/slices/auth-slice"
import onboarding, { saveOnboarding } from "@/store/slices/onboarding-slice"
import ui, { saveUi } from "@/store/slices/ui-slice"

export const store = configureStore({ reducer: { auth, onboarding, ui } })

// Persist client-side state so it survives reloads.
let previous = store.getState()
store.subscribe(() => {
  const next = store.getState()
  if (next.onboarding !== previous.onboarding) saveOnboarding(next.onboarding)
  if (next.ui !== previous.ui) saveUi(next.ui)
  previous = next
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
