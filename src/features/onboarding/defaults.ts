import type { SessionUser } from "@/store/slices/auth-slice"
import {
  countryOptions,
  voiceOptions,
  weekdays,
  type StepDataMap,
} from "./schemas"
import type { StepId } from "./steps"

const browserTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone

/** Default answers for a step: saved values win, otherwise sensible starting points. */
export function stepDefaults<K extends StepId>(id: K, saved: Partial<StepDataMap>, user: SessionUser | null): StepDataMap[K] {
  if (saved[id]) return saved[id] as StepDataMap[K]
  const businessName = saved.profile?.businessName ?? user?.organization?.name ?? ""
  const defaults: StepDataMap = {
    profile: {
      businessName,
      ownerName: user?.name ?? "",
      businessEmail: user?.email ?? "",
      address: "",
      country: countryOptions[0].value,
      timezone: browserTimezone(),
    },
    industry: { industry: "", otherIndustry: "", teamSize: "" },
    services: { services: [{ name: "", startingPrice: "" }] },
    areas: { radius: "25", areas: [{ value: "" }] },
    hours: {
      days: weekdays.map((day) => ({ day, open: !["Saturday", "Sunday"].includes(day), from: "08:00", to: "17:00" })),
    },
    "ai-receptionist": {
      voice: voiceOptions[0].value,
      greeting: `Identify as AI and introduce ${businessName || "your business"}`,
      emergencyRouting: "Active damage → Owner · Danger → Emergency services",
    },
    phone: { businessNumber: "", forwardingNumber: "", callHandling: "all" },
    calendar: { provider: "google", calendarEmail: saved.profile?.businessEmail ?? user?.email ?? "" },
    appointments: { duration: "60", buffer: "15", minNoticeHours: "4", maxAdvanceDays: "60", requireApproval: true },
    templates: { quoteValidityDays: "30", depositPercent: "40", paymentTerms: "due-on-completion", requireSignature: true, quoteFooter: "" },
    activate: { tested: false },
  }
  return defaults[id]
}
