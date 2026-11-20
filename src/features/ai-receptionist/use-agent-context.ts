import { useAppSelector } from "@/app/store/hooks"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { selectUser } from "@/store/slices/auth-slice"
import { selectOnboarding } from "@/store/slices/onboarding-slice"
import { hoursSummary, type AgentContext } from "./summaries"

/** Gathers what the agent screens need from the profile and onboarding answers. */
export function useAgentContext(): AgentContext {
  const user = useAppSelector(selectUser)
  const { data } = useAppSelector(selectOnboarding)
  const [timezone] = useBusinessTimezone()
  const industry = data.industry ? (data.industry.industry === "Other" ? data.industry.otherIndustry : data.industry.industry) : null
  return {
    businessName: data.profile?.businessName ?? user?.organization?.name ?? "",
    ownerFirstName: (data.profile?.ownerName ?? user?.name ?? "the owner").split(/\s+/)[0],
    hoursText: hoursSummary(data.hours),
    servicesCount: data.services ? data.services.services.length : null,
    industry,
    businessNumber: data.phone?.businessNumber || null,
    timezone,
  }
}
