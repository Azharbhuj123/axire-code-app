import { createSlice, type PayloadAction } from "@reduxjs/toolkit"
import { stepSchemas, type StepDataMap, type StepSave } from "@/features/onboarding/schemas"
import { onboardingSteps, TOTAL_STEPS, type StepId } from "@/features/onboarding/steps"

/**
 * Setup-wizard progress and answers. Client-side workflow state, persisted to localStorage until
 * the API exposes onboarding endpoints; once it does, the answers should move to TanStack Query.
 */
export interface OnboardingState {
  completed: StepId[]
  current: StepId
  data: Partial<StepDataMap>
}

const STORAGE_KEY = "onboarding_state_v2"
const stepIds = onboardingSteps.map((s) => s.id)
const isStepId = (v: unknown): v is StepId => stepIds.includes(v as StepId)

const initialState: OnboardingState = { completed: [], current: "profile", data: {} }

/** Reads saved state, dropping any step answers that no longer satisfy that step's schema. */
export function loadOnboarding(): OnboardingState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return initialState
    const parsed = JSON.parse(raw) as { completed?: unknown[]; current?: unknown; data?: Record<string, unknown> }
    const data: Record<string, unknown> = {}
    for (const id of stepIds) {
      const result = stepSchemas[id].safeParse(parsed.data?.[id])
      if (result.success) data[id] = result.data
    }
    const completed = (parsed.completed ?? []).filter(isStepId).filter((id) => id in data)
    return { completed, current: isStepId(parsed.current) ? parsed.current : "profile", data: data as Partial<StepDataMap> }
  } catch {
    return initialState
  }
}

export function saveOnboarding(state: OnboardingState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* storage unavailable */
  }
}

const firstUnfinished = (completed: StepId[]): StepId => stepIds.find((id) => !completed.includes(id)) ?? stepIds[stepIds.length - 1]

const onboardingSlice = createSlice({
  name: "onboarding",
  initialState: loadOnboarding(),
  reducers: {
    /** Stores a step's answers without changing progress (used by the standalone tabs). */
    stepDataSaved(state, { payload }: PayloadAction<StepSave>) {
      ;(state.data as Record<string, unknown>)[payload.id] = payload.values
    },
    /** Stores a step's answers, marks it done and moves to the next unfinished step. */
    stepSubmitted(state, { payload }: PayloadAction<StepSave>) {
      ;(state.data as Record<string, unknown>)[payload.id] = payload.values
      if (!state.completed.includes(payload.id)) state.completed.push(payload.id)
      state.current = firstUnfinished(state.completed)
    },
    stepSelected(state, { payload }: PayloadAction<StepId>) {
      state.current = payload
    },
    /** Reopens the checklist for review. Saved answers are kept and prefill every form. */
    onboardingRestarted(state) {
      state.completed = []
      state.current = "profile"
    },
  },
  selectors: {
    selectOnboarding: (s) => s,
    selectIsOnboardingComplete: (s) => s.completed.length >= TOTAL_STEPS,
  },
})

export const { stepDataSaved, stepSubmitted, stepSelected, onboardingRestarted } = onboardingSlice.actions
export const { selectOnboarding, selectIsOnboardingComplete } = onboardingSlice.selectors
export default onboardingSlice.reducer
