import { useCallback, useMemo } from "react"
import { useAppDispatch, useAppSelector } from "@/app/store/hooks"
import { TOTAL_STEPS } from "@/features/onboarding/steps"
import { notificationRead, notificationsAllRead, selectReadIds, selectServerNotifications, type AppNotification } from "@/store/slices/notifications-slice"
import { selectIsOnboardingComplete, selectOnboarding } from "@/store/slices/onboarding-slice"

export interface NotificationView extends AppNotification {
  read: boolean
}

const ONBOARDING_ID = "onboarding-incomplete"

/** Server notifications plus the ones the app derives from its own state, newest first. */
export function useNotifications() {
  const dispatch = useAppDispatch()
  const server = useAppSelector(selectServerNotifications)
  const readIds = useAppSelector(selectReadIds)
  const onboarding = useAppSelector(selectOnboarding)
  const onboardingComplete = useAppSelector(selectIsOnboardingComplete)
  const done = onboarding.completed.length

  const items = useMemo<NotificationView[]>(() => {
    const derived: AppNotification[] = onboardingComplete
      ? []
      : [
          {
            id: ONBOARDING_ID,
            title: "Finish setting up your workspace",
            description: `${done} of ${TOTAL_STEPS} setup steps complete. Your AI receptionist can’t go live until setup is done.`,
            href: "/getting-started",
          },
        ]
    return [...server, ...derived]
      .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""))
      .map((n) => ({ ...n, read: readIds.includes(n.id) }))
  }, [server, onboardingComplete, done, readIds])

  const unreadCount = items.filter((n) => !n.read).length
  const markRead = useCallback((id: string) => dispatch(notificationRead(id)), [dispatch])
  const markAllRead = useCallback(() => dispatch(notificationsAllRead(items.map((n) => n.id))), [dispatch, items])

  return { items, unreadCount, markRead, markAllRead }
}
