import type { AiOverview } from "../types"

/** Sample overview for the development demo session only. Loaded with a dynamic import behind `import.meta.env.DEV`. */
export function demoOverview(): AiOverview {
  const started = new Date()
  started.setHours(9, 42, 0, 0)
  return {
    metrics: {
      callsHandledToday: 46,
      answerRatePercent: 95.8,
      averageDurationSeconds: 168,
      durationDeltaSeconds: -18,
      callToLeadPercent: 62.5,
      qualifiedConversations: 30,
      missed: 0,
      escalated: 2,
      escalationsDelivered: 2,
    },
    recentCall: {
      id: "c-0",
      callerName: "Sarah Miller",
      startedAt: started.toISOString(),
      durationSeconds: 168,
      subject: "Roof inspection · Storm damage",
      customerMessage: "Hail hit my roof last night. Can someone come take a look?",
      aiResponse: "Of course, Sarah. I can arrange an inspection. Are you planning to file an insurance claim?",
      details: { service: "Roof inspection", priority: "High · Hail damage", property: "418 Oakridge Dr, Austin, TX" },
    },
  }
}
