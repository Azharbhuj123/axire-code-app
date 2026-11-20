import { parsePhoneNumberFromString } from "libphonenumber-js/min"
import type { HoursValues } from "@/features/onboarding/schemas"
import { formatDate } from "@/utils/format"
import {
  afterHoursOptions,
  bookingChannelOptions,
  countLines,
  lines,
  noAnswerActionOptions,
  paceOptions,
  voices,
  type AgentConfig,
  type AgentSectionId,
} from "./schemas"

/** Facts from elsewhere in the app (profile, onboarding answers) that the agent's summaries mention. */
export interface AgentContext {
  businessName: string
  ownerFirstName: string
  /** e.g. "Mon–Fri, 8–5" */
  hoursText: string
  servicesCount: number | null
  industry: string | null
  /** E.164, from the onboarding business-number step. */
  businessNumber: string | null
  timezone: string
}

const DAY_ABBR: Record<string, string> = { Monday: "Mon", Tuesday: "Tue", Wednesday: "Wed", Thursday: "Thu", Friday: "Fri", Saturday: "Sat", Sunday: "Sun" }
const hour12 = (t: string) => {
  const h = Number(t.slice(0, 2))
  const m = t.slice(3, 5)
  const h12 = h % 12 === 0 ? 12 : h % 12
  return m === "00" ? String(h12) : `${h12}:${m}`
}

/** "Mon–Fri, 8–5" from the onboarding hours, or the same default the design uses when none are saved. */
export function hoursSummary(hours?: HoursValues): string {
  if (!hours) return "Mon–Fri, 8–5"
  const open = hours.days.filter((d) => d.open)
  if (open.length === 0) return "Closed"
  const same = open.every((d) => d.from === open[0].from && d.to === open[0].to)
  const names = open.map((d) => DAY_ABBR[d.day] ?? d.day)
  const contiguous = open.length > 1 && hours.days.indexOf(open[open.length - 1]) - hours.days.indexOf(open[0]) === open.length - 1
  const range = open.length === 1 ? names[0] : contiguous ? `${names[0]}–${names[names.length - 1]}` : names.join(", ")
  return same ? `${range}, ${hour12(open[0].from)}–${hour12(open[0].to)}` : `${range} (varies)`
}

export function formatPhone(e164: string) {
  const p = parsePhoneNumberFromString(e164)
  return p ? `+${p.countryCallingCode} ${p.formatNational()}` : e164
}

/** Fills the {business} and {agent} placeholders in the greeting. */
export function resolveGreeting(script: string, vars: { business: string; agent: string }) {
  return script.replaceAll("{business}", vars.business || "your business").replaceAll("{agent}", vars.agent)
}

const tone = (voice: string) => voices.find((v) => v.value === voice)?.tone ?? ""
const labelOf = <T extends { value: string; label: string }>(opts: readonly T[], value: string) => opts.find((o) => o.value === value)?.label ?? value

/** The few lines each section card shows. */
export function sectionSummary(id: AgentSectionId, c: AgentConfig, ctx: AgentContext): string[] {
  switch (id) {
    case "personality":
      return [
        `${c.personality.voice} · ${c.personality.language} · ${tone(c.personality.voice)}`,
        `Speaking pace: ${labelOf(paceOptions, c.personality.pace)} · Interruption: ${c.personality.interruption ? "On" : "Off"}`,
      ]
    case "greeting":
      return [`“${resolveGreeting(c.greeting.script, { business: ctx.businessName, agent: c.personality.voice })}”`]
    case "knowledge":
      return [
        c.knowledge.topics,
        `${countLines(c.knowledge.faqs)} FAQs${c.knowledge.insuranceGuidance ? " · Insurance claim guidance" : ""}`,
        c.knowledge.reviewedAt ? `Last reviewed ${formatDate(c.knowledge.reviewedAt, ctx.timezone)}` : "Not reviewed yet",
      ]
    case "qualification":
      return lines(c.qualification.questions)
        .slice(0, 3)
        .map((q, i) => `${i + 1}. ${q}`)
    case "hours":
      return [`${ctx.hoursText} · ${ctx.timezone.split("/").pop()?.replace(/_/g, " ")}`, `After hours: ${labelOf(afterHoursOptions, c.hours.afterHours)}`, c.hours.holidayNote].filter(Boolean)
    case "routing":
      return [
        `Forward to ${ctx.ownerFirstName}: ${formatPhone(c.routing.forwardTo)}`,
        `No answer in ${c.routing.noAnswerSeconds}s → ${labelOf(noAnswerActionOptions, c.routing.noAnswerAction).toLowerCase()}`,
        c.routing.neverPromise ? "Never promise pricing or coverage" : "",
      ].filter(Boolean)
    case "emergency":
      return lines(c.emergency.rules).slice(0, 3)
    case "booking":
      return [
        c.booking.channels.map((ch) => labelOf(bookingChannelOptions, ch)).join(" · "),
        c.booking.respectAvailability ? "Respect crew availability + travel buffers" : "Ignore crew availability",
        `Customer + owner confirmation: ${c.booking.requireConfirmation ? "On" : "Off"}`,
      ]
    case "languages":
      return [
        c.languages.languages.join(" · "),
        c.languages.discloseAi ? "Identify as AI at the start of every call" : "",
        c.languages.recordWithConsent ? "Recording only with customer consent" : "",
      ].filter(Boolean)
  }
}
