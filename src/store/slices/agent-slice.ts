import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import { defaultAgentConfig } from "@/features/ai-receptionist/defaults"
import { agentSchemas, type AgentConfig, type AgentSectionId } from "@/features/ai-receptionist/schemas"

/**
 * AI agent settings and whether the agent is taking calls. Client-side workflow state, persisted to
 * localStorage until the API exposes agent endpoints; then it should move to TanStack Query.
 */
interface AgentState {
  config: AgentConfig
  /** False while the agent is paused. */
  active: boolean
}

const STORAGE_KEY = "agent_state"

/** Reads saved state, falling back to the default for any section that no longer validates. */
export function loadAgent(): AgentState {
  const fallback: AgentState = { config: defaultAgentConfig, active: true }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as { config?: Record<string, unknown>; active?: unknown }
    const config = { ...defaultAgentConfig } as Record<AgentSectionId, unknown>
    for (const id of Object.keys(agentSchemas) as AgentSectionId[]) {
      const result = agentSchemas[id].safeParse(parsed.config?.[id])
      if (result.success) config[id] = result.data
    }
    return { config: config as AgentConfig, active: parsed.active !== false }
  } catch {
    return fallback
  }
}

export function saveAgent(state: AgentState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* storage unavailable */
  }
}

const slice = createSlice({
  name: "agent",
  initialState: loadAgent(),
  reducers: {
    agentConfigSaved(state, { payload }: PayloadAction<AgentConfig>) {
      state.config = payload
    },
    agentActiveChanged(state, { payload }: PayloadAction<boolean>) {
      state.active = payload
    },
  },
  selectors: {
    selectAgentConfig: (s) => s.config,
    selectAgentActive: (s) => s.active,
  },
})

export const { agentConfigSaved, agentActiveChanged } = slice.actions
export const { selectAgentConfig, selectAgentActive } = slice.selectors
export default slice.reducer
