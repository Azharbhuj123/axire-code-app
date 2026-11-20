import { createSlice } from "@reduxjs/toolkit"

const uiSlice = createSlice({
  name: "ui",
  initialState: { sidebarOpen: true },
  reducers: {
    sidebarToggled(state) {
      state.sidebarOpen = !state.sidebarOpen
    },
  },
  selectors: { selectSidebarOpen: (s) => s.sidebarOpen },
})

export const { sidebarToggled } = uiSlice.actions
export const { selectSidebarOpen } = uiSlice.selectors
export default uiSlice.reducer
