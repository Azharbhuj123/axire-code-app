export type ReviewSource = "Google" | "Facebook" | "Direct feedback"
export type ReviewStatus = "needs_response" | "response_drafted" | "responded"

export const reviewStatusLabels: Record<ReviewStatus, string> = { needs_response: "Needs response", response_drafted: "Response drafted", responded: "Responded" }

export interface Review {
  id: string
  customer: string
  source: ReviewSource
  /** YYYY-MM-DD */
  date: string
  rating: number
  text: string
  status: ReviewStatus
  response: string
}

export interface ReviewRequest {
  id: string
  customer: string
  job: string
  channel: string
  timing: string
  status: "queued" | "sent"
  /** ISO timestamp. */
  at: string
}

export interface NewReviewRequest {
  customer: string
  job: string
  channel: string
  timing: string
}

export const timingOptions = ["Immediately after final payment", "2 hours after final payment", "Next morning at 9:00 AM", "3 days after completion"]
export const destinationOptions = ["Google review link · Not configured", "Facebook review link · Not configured", "Let the customer choose"]
