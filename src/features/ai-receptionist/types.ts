/** GET /ai-receptionist/overview */
export interface AiOverview {
  metrics: {
    callsHandledToday: number
    answerRatePercent: number
    averageDurationSeconds: number
    /** Negative when calls got shorter than last week. */
    durationDeltaSeconds: number
    callToLeadPercent: number
    qualifiedConversations: number
    missed: number
    escalated: number
    escalationsDelivered: number
  }
  recentCall: {
    id: string
    callerName: string
    startedAt: string
    durationSeconds: number
    subject: string
    customerMessage: string
    aiResponse: string
    details: { service: string; priority: string; property: string }
  } | null
}
