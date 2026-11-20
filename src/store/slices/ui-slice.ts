import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

/** Client-side preferences. */
export interface UiState {
  /** Business timezone chosen from the header date control, before a profile exists. */
  timezone: string | null
}

const STORAGE_KEY = "ui_preferences"

export function loadUi(): UiState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? (JSON.parse(raw) as Partial<UiState>) : {}
    return { timezone: typeof parsed.timezone === "string" ? parsed.timezone : null }
  } catch {
    return { timezone: null }
  }
}

export function saveUi(state: UiState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* storage unavailable */
  }
}

const uiSlice = createSlice({
  name: "ui",
  initialState: loadUi(),
  reducers: {
    timezoneChanged(state, { payload }: PayloadAction<string>) {
      state.timezone = payload
    },
  },
  selectors: { selectTimezonePreference: (s) => s.timezone },
})

export const { timezoneChanged } = uiSlice.actions
export const { selectTimezonePreference } = uiSlice.selectors
export default uiSlice.reducer
