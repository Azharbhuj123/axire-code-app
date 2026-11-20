import { configureStore } from "@reduxjs/toolkit"
import auth from "@/store/slices/auth-slice"
import ui from "@/store/slices/ui-slice"

export const store = configureStore({ reducer: { auth, ui } })

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
