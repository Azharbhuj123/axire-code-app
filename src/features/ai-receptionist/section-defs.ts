import {
  afterHoursOptions,
  bookingChannelOptions,
  countLines,
  languageOptions,
  noAnswerActionOptions,
  noAnswerSecondsOptions,
  paceOptions,
  voices,
  type AgentConfig,
  type AgentSectionId,
} from "./schemas"

type Option = { readonly value: string; readonly label: string }

export type FieldDef =
  | { kind: "text"; name: string; label: string; hint?: string }
  | { kind: "textarea"; name: string; label: string; hint?: string; rows?: number }
  | { kind: "select"; name: string; label: string; options: readonly Option[] }
  | { kind: "switch"; name: string; label: string; hint?: string }
  | { kind: "checks"; name: string; label: string; options: readonly Option[] }
  | { kind: "phone"; name: string; label: string; hint?: string }

export interface SectionDef {
  id: AgentSectionId
  title: string
  description: string
  linkLabel: (c: AgentConfig) => string
  fields: FieldDef[]
}

/** The nine configuration sections, in the order the design lays them out (three per row). */
export const sectionDefs: SectionDef[] = [
  {
    id: "personality",
    title: "Personality & voice",
    description: "How your agent sounds.",
    linkLabel: () => "Voice options →",
    fields: [
      { kind: "select", name: "voice", label: "Voice", options: voices.map((v) => ({ value: v.value, label: v.label })) },
      { kind: "text", name: "language", label: "Language & accent", hint: "For example “US English”." },
      { kind: "select", name: "pace", label: "Speaking pace", options: paceOptions },
      { kind: "switch", name: "interruption", label: "Allow callers to interrupt", hint: "The agent stops talking when the caller speaks." },
    ],
  },
  {
    id: "greeting",
    title: "Greeting script",
    description: "The first thing callers hear.",
    linkLabel: () => "Edit greeting →",
    fields: [
      {
        kind: "textarea",
        name: "script",
        label: "Greeting",
        rows: 4,
        hint: "Use {business} and {agent} to insert your business name and the agent’s name. The greeting must say the agent is an AI.",
      },
    ],
  },
  {
    id: "knowledge",
    title: "Knowledge base",
    description: "What the agent knows about your business.",
    linkLabel: () => "Manage knowledge →",
    fields: [
      { kind: "text", name: "topics", label: "What you cover", hint: "For example “Roofing · Gutters · Repairs”." },
      { kind: "textarea", name: "faqs", label: "FAQs the agent can answer", rows: 6, hint: "One question per line." },
      { kind: "switch", name: "insuranceGuidance", label: "Insurance claim guidance", hint: "Lets the agent explain the claim process in general terms." },
    ],
  },
  {
    id: "qualification",
    title: "Qualification questions",
    description: "What the agent asks before booking.",
    linkLabel: (c) => `${countLines(c.qualification.questions)} questions · Edit →`,
    fields: [{ kind: "textarea", name: "questions", label: "Questions, in order", rows: 7, hint: "One question per line, up to 12." }],
  },
  {
    id: "hours",
    title: "Hours & after-hours handling",
    description: "What happens outside business hours.",
    linkLabel: () => "Edit schedule →",
    fields: [
      { kind: "select", name: "afterHours", label: "After hours", options: afterHoursOptions },
      { kind: "text", name: "holidayNote", label: "Holiday exception", hint: "Your open hours come from Getting started." },
    ],
  },
  {
    id: "routing",
    title: "Call routing & human handoff",
    description: "When and where calls go to a person.",
    linkLabel: () => "Edit routing →",
    fields: [
      { kind: "phone", name: "forwardTo", label: "Forward to" },
      { kind: "select", name: "noAnswerSeconds", label: "If no one answers within", options: noAnswerSecondsOptions },
      { kind: "select", name: "noAnswerAction", label: "Then", options: noAnswerActionOptions },
      { kind: "switch", name: "neverPromise", label: "Never promise pricing or coverage", hint: "The agent hands pricing questions to you." },
    ],
  },
  {
    id: "emergency",
    title: "Emergency rules",
    description: "How urgent situations are handled.",
    linkLabel: () => "Review emergency script →",
    fields: [{ kind: "textarea", name: "rules", label: "Rules", rows: 5, hint: "One rule per line. Fire, gas and injury should always go to local emergency services." }],
  },
  {
    id: "booking",
    title: "Booking permissions",
    description: "What the agent is allowed to book.",
    linkLabel: () => "Edit permissions →",
    fields: [
      { kind: "checks", name: "channels", label: "Appointment types", options: bookingChannelOptions },
      { kind: "switch", name: "respectAvailability", label: "Respect crew availability and travel buffers" },
      { kind: "switch", name: "requireConfirmation", label: "Customer and owner confirmation", hint: "Nothing is final until both confirm." },
    ],
  },
  {
    id: "languages",
    title: "Languages & disclosure",
    description: "Languages spoken and what callers are told.",
    linkLabel: () => "Manage languages →",
    fields: [
      { kind: "checks", name: "languages", label: "Languages", options: languageOptions },
      { kind: "switch", name: "discloseAi", label: "Identify as AI at the start of every call" },
      { kind: "switch", name: "recordWithConsent", label: "Record only with customer consent" },
    ],
  },
]
