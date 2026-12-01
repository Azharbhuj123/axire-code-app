import { configureStore } from "@reduxjs/toolkit"
import agent, { saveAgent } from "@/store/slices/agent-slice"
import auth from "@/store/slices/auth-slice"
import notifications, { saveNotificationsRead } from "@/store/slices/notifications-slice"
import onboarding, { saveOnboarding } from "@/store/slices/onboarding-slice"
import support, { saveSupport } from "@/store/slices/support-slice"
import ui, { saveUi } from "@/store/slices/ui-slice"

export const store = configureStore({ reducer: { agent, auth, notifications, onboarding, support, ui } })

// Persist client-side state so it survives reloads.
let previous = store.getState()
store.subscribe(() => {
  const next = store.getState()
  if (next.onboarding !== previous.onboarding) saveOnboarding(next.onboarding)
  if (next.ui !== previous.ui) saveUi(next.ui)
  if (next.agent !== previous.agent) saveAgent(next.agent)
  if (next.notifications.readIds !== previous.notifications.readIds) saveNotificationsRead(next.notifications.readIds)
  if (next.support.messages !== previous.support.messages) saveSupport(next.support)
  previous = next
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
