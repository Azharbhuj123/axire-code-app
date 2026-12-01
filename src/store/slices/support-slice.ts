import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import type { ChatMessage } from "@/features/support/assistant"

/** The AI assistant conversation, shared by the floating widget and the Support Center. Kept for the browser session. */
export interface SupportState {
  open: boolean
  messages: ChatMessage[]
}

const KEY = "support_chat"
const welcome: ChatMessage = { id: "welcome", role: "assistant", text: "Hi! I’m the Axire assistant. Ask me how anything in the platform works." }

function load(): SupportState {
  try {
    const raw = sessionStorage.getItem(KEY)
    const parsed = raw ? (JSON.parse(raw) as Partial<SupportState>) : {}
    return { open: false, messages: Array.isArray(parsed.messages) && parsed.messages.length > 0 ? parsed.messages : [welcome] }
  } catch {
    return { open: false, messages: [welcome] }
  }
}
export function saveSupport(state: SupportState) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ messages: state.messages }))
  } catch {
    /* storage unavailable */
  }
}

const slice = createSlice({
  name: "support",
  initialState: load(),
  reducers: {
    widgetToggled(state, { payload }: PayloadAction<boolean | undefined>) {
      state.open = payload ?? !state.open
    },
    messageAdded(state, { payload }: PayloadAction<ChatMessage>) {
      state.messages.push(payload)
    },
    chatCleared(state) {
      state.messages = [welcome]
    },
  },
  selectors: { selectSupport: (s) => s },
})

export const { widgetToggled, messageAdded, chatCleared } = slice.actions
export const { selectSupport } = slice.selectors
export default slice.reducer
