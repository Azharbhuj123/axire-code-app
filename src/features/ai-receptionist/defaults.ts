import type { AgentConfig } from "./schemas"

export const defaultAgentConfig: AgentConfig = {
  personality: { voice: "Avery", language: "US English", pace: "natural", interruption: true },
  greeting: { script: "Thank you for calling {business}. I’m {agent}, your AI assistant. How can I help today?" },
  knowledge: {
    topics: "Roofing · Gutters · Repairs · Inspections",
    faqs: [
      "Do you offer free inspections?",
      "How quickly can someone visit?",
      "Do you work with insurance claims?",
      "What areas do you serve?",
      "Are you licensed and insured?",
      "How long does a roof replacement take?",
      "Do you repair storm damage?",
      "What materials do you install?",
      "Do you offer financing?",
      "What warranty do you provide?",
      "Can I get an estimate over the phone?",
      "How do I pay a deposit?",
    ].join("\n"),
    insuranceGuidance: true,
    reviewedAt: null,
  },
  qualification: {
    questions: [
      "What service do you need?",
      "Property address & roof material?",
      "Insurance claim? Active damage?",
      "When did the issue start?",
      "When would you like a visit?",
      "What is the best number to reach you?",
    ].join("\n"),
  },
  hours: { afterHours: "qualify-offer", holidayNote: "Holiday exception: Nov 26–27" },
  routing: { forwardTo: "+15125550101", noAnswerSeconds: "20", noAnswerAction: "callback-task", neverPromise: true },
  emergency: {
    rules: ["Active water damage → priority escalation", "Fire, gas or injury → local emergency services; never give safety instructions"].join("\n"),
  },
  booking: { channels: ["phone", "virtual", "visit"], respectAvailability: true, requireConfirmation: true },
  languages: { languages: ["English", "Spanish"], discloseAi: true, recordWithConsent: true },
}
