import { z } from "zod"
import { isValidPhone } from "@/lib/validation/phone"

/** Agent settings. Each section has its own schema so it can be edited and validated on its own. */

export const voices = [
  { value: "Avery", label: "Avery · Warm, professional", tone: "Warm, professional" },
  { value: "Jordan", label: "Jordan · Calm, concise", tone: "Calm, concise" },
  { value: "Riley", label: "Riley · Friendly, upbeat", tone: "Friendly, upbeat" },
] as const

export const paceOptions = [
  { value: "slow", label: "Slow" },
  { value: "natural", label: "Natural" },
  { value: "fast", label: "Fast" },
] as const

export const afterHoursOptions = [
  { value: "qualify-offer", label: "Qualify the caller and offer the next visit" },
  { value: "take-message", label: "Take a message for the next business day" },
  { value: "forward-owner", label: "Forward to the owner" },
] as const

export const noAnswerSecondsOptions = ["10", "20", "30", "45"].map((v) => ({ value: v, label: `${v} seconds` }))

export const noAnswerActionOptions = [
  { value: "callback-task", label: "Create a callback task" },
  { value: "voicemail", label: "Take a voicemail" },
] as const

export const bookingChannelOptions = [
  { value: "phone", label: "Phone" },
  { value: "virtual", label: "Virtual" },
  { value: "visit", label: "Property visits" },
] as const

export const languageOptions = [
  { value: "English", label: "English" },
  { value: "Spanish", label: "Spanish" },
] as const

const lines = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean)
export const countLines = (text: string) => lines(text).length
export { lines }

export const personalitySchema = z.object({
  voice: z.string().min(1, "Choose a voice"),
  language: z.string().trim().min(2, "Enter a language"),
  pace: z.enum(["slow", "natural", "fast"]),
  interruption: z.boolean(),
})

export const greetingSchema = z.object({
  script: z
    .string()
    .trim()
    .min(10, "Write a greeting of at least 10 characters")
    .max(300, "Keep the greeting under 300 characters")
    .refine((v) => /ai|assistant|virtual/i.test(v), "The greeting must identify the agent as AI, for example “your AI assistant”."),
})

export const knowledgeSchema = z.object({
  topics: z.string().trim().min(2, "List what your business covers"),
  faqs: z.string().refine((v) => countLines(v) >= 1, "Add at least one FAQ (one per line)"),
  insuranceGuidance: z.boolean(),
  reviewedAt: z.string().nullable(),
})

export const qualificationSchema = z.object({
  questions: z.string().refine((v) => countLines(v) >= 1, "Add at least one question (one per line)").refine((v) => countLines(v) <= 12, "Use at most 12 questions"),
})

export const hoursSchema = z.object({
  afterHours: z.enum(["qualify-offer", "take-message", "forward-owner"]),
  holidayNote: z.string().trim().max(120, "Keep the note under 120 characters"),
})

export const routingSchema = z.object({
  forwardTo: z.string().refine(isValidPhone, "Enter a valid phone number"),
  noAnswerSeconds: z.string().min(1),
  noAnswerAction: z.enum(["callback-task", "voicemail"]),
  neverPromise: z.boolean(),
})

export const emergencySchema = z.object({
  rules: z.string().refine((v) => countLines(v) >= 1, "Add at least one rule (one per line)"),
})

export const bookingSchema = z.object({
  channels: z.array(z.enum(["phone", "virtual", "visit"])).min(1, "Allow at least one booking type"),
  respectAvailability: z.boolean(),
  requireConfirmation: z.boolean(),
})

export const languagesSchema = z.object({
  languages: z.array(z.enum(["English", "Spanish"])).min(1, "Choose at least one language"),
  discloseAi: z.boolean(),
  recordWithConsent: z.boolean(),
})

export const agentSchemas = {
  personality: personalitySchema,
  greeting: greetingSchema,
  knowledge: knowledgeSchema,
  qualification: qualificationSchema,
  hours: hoursSchema,
  routing: routingSchema,
  emergency: emergencySchema,
  booking: bookingSchema,
  languages: languagesSchema,
}

export type AgentSectionId = keyof typeof agentSchemas
export type AgentConfig = { [K in AgentSectionId]: z.infer<(typeof agentSchemas)[K]> }
