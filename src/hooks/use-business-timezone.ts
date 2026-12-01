import { useCallback } from "react"
import { useAppDispatch, useAppSelector } from "@/app/store/hooks"
import { selectOnboarding, stepDataSaved } from "@/store/slices/onboarding-slice"
import { selectTimezonePreference, timezoneChanged } from "@/store/slices/ui-slice"

export const browserTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone

/**
 * The business timezone. The saved business profile wins, then the header preference, then the browser.
 * Changing it updates both, so the profile form and the header never disagree.
 */
export function useBusinessTimezone(): [string, (timezone: string) => void] {
  const dispatch = useAppDispatch()
  const profile = useAppSelector(selectOnboarding).data.profile
  const preference = useAppSelector(selectTimezonePreference)

  const set = useCallback(
    (timezone: string) => {
      dispatch(timezoneChanged(timezone))
      if (profile) dispatch(stepDataSaved({ id: "profile", values: { ...profile, timezone } }))
    },
    [dispatch, profile],
  )

  return [profile?.timezone ?? preference ?? browserTimezone(), set]
}
