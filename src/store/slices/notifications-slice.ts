import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

export interface AppNotification {
  id: string
  title: string
  description?: string
  /** ISO timestamp. Omitted for notifications the app derives from its own state. */
  createdAt?: string
  /** Where clicking the notification goes. */
  href?: string
}

/**
 * Notifications pushed in from the API (`notificationsReceived`) plus which ids the user has read.
 * Nothing is mocked: until the API exists the list is empty, and the header also derives
 * notifications from app state (see use-notifications).
 */
interface NotificationsState {
  items: AppNotification[]
  readIds: string[]
}

const STORAGE_KEY = "notifications_read"

export function loadNotifications(): NotificationsState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? (JSON.parse(raw) as unknown) : []
    return { items: [], readIds: Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [] }
  } catch {
    return { items: [], readIds: [] }
  }
}

export function saveNotificationsRead(readIds: string[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(readIds))
  } catch {
    /* storage unavailable */
  }
}

const slice = createSlice({
  name: "notifications",
  initialState: loadNotifications(),
  reducers: {
    /** Replaces the server-provided list. */
    notificationsReceived(state, { payload }: PayloadAction<AppNotification[]>) {
      state.items = payload
    },
    notificationRead(state, { payload }: PayloadAction<string>) {
      if (!state.readIds.includes(payload)) state.readIds.push(payload)
    },
    notificationsAllRead(state, { payload }: PayloadAction<string[]>) {
      for (const id of payload) if (!state.readIds.includes(id)) state.readIds.push(id)
    },
  },
  selectors: {
    selectServerNotifications: (s) => s.items,
    selectReadIds: (s) => s.readIds,
  },
})

export const { notificationsReceived, notificationRead, notificationsAllRead } = slice.actions
export const { selectServerNotifications, selectReadIds } = slice.selectors
export default slice.reducer
