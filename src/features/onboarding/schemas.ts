import { z } from "zod"
import type { DropdownOption } from "@/components/forms/dropdown"
import { isValidPhone } from "@/lib/validation/phone"
import type { CountryCode } from "@/lib/validation/phone"
import type { StepId } from "./steps"

const opts = (...values: string[]): DropdownOption[] => values.map((v) => ({ value: v, label: v }))
const timeToMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))

/* ---------- 1. Business profile ---------- */
export const profileSchema = z.object({
  businessName: z.string().trim().min(2, "Enter your business name"),
  ownerName: z.string().trim().min(2, "Enter your name"),
  businessEmail: z.email("Enter a valid email address"),
  address: z.string().trim().min(5, "Enter your business address"),
  country: z.string().min(1, "Select a country"),
  timezone: z.string().min(1, "Select a timezone"),
})
export type ProfileValues = z.infer<typeof profileSchema>
export const countryOptions = opts("United States", "Canada", "United Kingdom", "Australia", "Ireland", "New Zealand")
const countryIso: Record<string, CountryCode> = { "United States": "US", Canada: "CA", "United Kingdom": "GB", Australia: "AU", Ireland: "IE", "New Zealand": "NZ" }
/** Calling-code default for phone fields, taken from the business country. */
export const isoForCountry = (name?: string): CountryCode => countryIso[name ?? ""] ?? "US"

/* ---------- 2. Industry ---------- */
export const industryOptions = opts(
  "Roofing", "Plumbing", "HVAC", "Electrical", "Landscaping", "Cleaning", "Painting", "General contracting", "Pest control", "Other",
)
export const teamSizeOptions = opts("Just me", "2–5 people", "6–15 people", "16–50 people", "50+ people")
export const industrySchema = z
  .object({
    industry: z.string().min(1, "Select your industry"),
    otherIndustry: z.string().trim(),
    teamSize: z.string().min(1, "Select your team size"),
  })
  .refine((v) => v.industry !== "Other" || v.otherIndustry.length >= 2, { path: ["otherIndustry"], message: "Describe your industry" })
export type IndustryValues = z.infer<typeof industrySchema>

/* ---------- 3. Services ---------- */
export const servicesSchema = z.object({
  services: z
    .array(
      z.object({
        name: z.string().trim().min(2, "Enter a service name"),
        startingPrice: z.string().trim().regex(/^(\d+(\.\d{1,2})?)?$/, "Enter a valid price, e.g. 250 or 250.50"),
      }),
    )
    .min(1, "Add at least one service")
    .max(30, "You can add up to 30 services"),
})
export type ServicesValues = z.infer<typeof servicesSchema>

/* ---------- 4. Service areas ---------- */
export const radiusOptions = opts("10", "25", "50", "100").map((o) => ({ ...o, label: `${o.value} miles from base` }))
export const areasSchema = z.object({
  radius: z.string().min(1, "Select a service radius"),
  areas: z.array(z.object({ value: z.string().trim().min(2, "Enter a city or ZIP / postal code") })).min(1, "Add at least one area").max(40),
})
export type AreasValues = z.infer<typeof areasSchema>

/* ---------- 5. Business hours ---------- */
export const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const
export const timeOptions: DropdownOption[] = Array.from({ length: 48 }, (_, i) => {
  const h = Math.floor(i / 2)
  const m = i % 2 ? "30" : "00"
  const value = `${String(h).padStart(2, "0")}:${m}`
  const hour12 = h % 12 === 0 ? 12 : h % 12
  return { value, label: `${hour12}:${m} ${h < 12 ? "AM" : "PM"}` }
})
export const hoursSchema = z
  .object({
    days: z.array(z.object({ day: z.string(), open: z.boolean(), from: z.string(), to: z.string() })).length(7),
  })
  .superRefine((v, ctx) => {
    if (!v.days.some((d) => d.open)) ctx.addIssue({ code: "custom", path: ["days"], message: "Open at least one day" })
    v.days.forEach((d, i) => {
      if (d.open && timeToMinutes(d.to) <= timeToMinutes(d.from)) ctx.addIssue({ code: "custom", path: ["days", i, "to"], message: "Closing time must be after opening" })
    })
  })
export type HoursValues = z.infer<typeof hoursSchema>

/* ---------- 6. AI receptionist ---------- */
export const voiceOptions = opts(
  "Avery · Warm, professional · US English",
  "Jordan · Calm, concise · US English",
  "Riley · Friendly, upbeat · US English",
)
export const aiReceptionistSchema = z.object({
  voice: z.string().min(1, "Choose an agent and voice"),
  greeting: z.string().trim().min(5, "Describe how the agent should greet callers"),
  emergencyRouting: z.string().trim().min(5, "Describe how emergencies are routed"),
})
export type AiReceptionistValues = z.infer<typeof aiReceptionistSchema>

/* ---------- 7. Business number ---------- */
export const callHandlingOptions: DropdownOption[] = [
  { value: "all", label: "AI answers every call" },
  { value: "after-hours", label: "AI answers after hours only" },
  { value: "overflow", label: "AI answers when I’m busy" },
]
export const phoneSchema = z.object({
  businessNumber: z.string().refine(isValidPhone, "Enter a valid phone number for the selected country"),
  forwardingNumber: z.string().refine((v) => v === "" || isValidPhone(v), "Enter a valid phone number for the selected country"),
  callHandling: z.string().min(1, "Choose how calls are handled"),
})
export type PhoneValues = z.infer<typeof phoneSchema>

/* ---------- 8. Calendar ---------- */
export const calendarProviderOptions: DropdownOption[] = [
  { value: "google", label: "Google Calendar" },
  { value: "outlook", label: "Microsoft Outlook" },
  { value: "icloud", label: "Apple iCloud" },
  { value: "none", label: "I’ll connect later" },
]
export const calendarSchema = z
  .object({ provider: z.string().min(1, "Choose a calendar"), calendarEmail: z.string().trim() })
  .superRefine((v, ctx) => {
    if (v.provider !== "none" && !z.email().safeParse(v.calendarEmail).success) {
      ctx.addIssue({ code: "custom", path: ["calendarEmail"], message: "Enter the email address of the calendar" })
    }
  })
export type CalendarValues = z.infer<typeof calendarSchema>

/* ---------- 9. Appointment settings ---------- */
export const durationOptions: DropdownOption[] = [
  { value: "30", label: "30 minutes" }, { value: "60", label: "1 hour" }, { value: "90", label: "1.5 hours" }, { value: "120", label: "2 hours" },
]
export const bufferOptions: DropdownOption[] = [
  { value: "0", label: "No buffer" }, { value: "15", label: "15 minutes" }, { value: "30", label: "30 minutes" }, { value: "60", label: "1 hour" },
]
export const noticeOptions: DropdownOption[] = [
  { value: "1", label: "1 hour" }, { value: "4", label: "4 hours" }, { value: "24", label: "1 day" }, { value: "48", label: "2 days" },
]
export const advanceOptions: DropdownOption[] = [
  { value: "14", label: "2 weeks" }, { value: "30", label: "30 days" }, { value: "60", label: "60 days" }, { value: "90", label: "90 days" },
]
export const appointmentsSchema = z.object({
  duration: z.string().min(1, "Select a default duration"),
  buffer: z.string().min(1, "Select a buffer"),
  minNoticeHours: z.string().min(1, "Select a notice period"),
  maxAdvanceDays: z.string().min(1, "Select how far ahead"),
  requireApproval: z.boolean(),
})
export type AppointmentsValues = z.infer<typeof appointmentsSchema>

/* ---------- 10. Quotation & contract templates ---------- */
export const validityOptions: DropdownOption[] = [
  { value: "7", label: "7 days" }, { value: "14", label: "14 days" }, { value: "30", label: "30 days" }, { value: "60", label: "60 days" },
]
export const paymentTermsOptions: DropdownOption[] = [
  { value: "due-on-completion", label: "Balance due on completion" },
  { value: "net-7", label: "Net 7 days" },
  { value: "net-14", label: "Net 14 days" },
  { value: "net-30", label: "Net 30 days" },
]
export const templatesSchema = z.object({
  quoteValidityDays: z.string().min(1, "Select how long quotes stay valid"),
  depositPercent: z
    .string()
    .trim()
    .regex(/^\d{1,3}$/, "Enter a whole number from 0 to 100")
    .refine((v) => Number(v) <= 100, "Enter a whole number from 0 to 100"),
  paymentTerms: z.string().min(1, "Select payment terms"),
  requireSignature: z.boolean(),
  quoteFooter: z.string().trim().max(500, "Keep the footer under 500 characters"),
})
export type TemplatesValues = z.infer<typeof templatesSchema>

/* ---------- 11. Activate ---------- */
export const activateSchema = z.object({
  tested: z.boolean().refine((v) => v, "Confirm that you have tested the AI receptionist"),
})
export type ActivateValues = z.infer<typeof activateSchema>

/* ---------- registry ---------- */
export interface StepDataMap {
  profile: ProfileValues
  industry: IndustryValues
  services: ServicesValues
  areas: AreasValues
  hours: HoursValues
  "ai-receptionist": AiReceptionistValues
  phone: PhoneValues
  calendar: CalendarValues
  appointments: AppointmentsValues
  templates: TemplatesValues
  activate: ActivateValues
}

export const stepSchemas: Record<StepId, z.ZodType> = {
  profile: profileSchema,
  industry: industrySchema,
  services: servicesSchema,
  areas: areasSchema,
  hours: hoursSchema,
  "ai-receptionist": aiReceptionistSchema,
  phone: phoneSchema,
  calendar: calendarSchema,
  appointments: appointmentsSchema,
  templates: templatesSchema,
  activate: activateSchema,
}

export type StepSave = { [K in StepId]: { id: K; values: StepDataMap[K] } }[StepId]
