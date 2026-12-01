import { ApiError } from "@/services/api/client"
import type { NewReviewRequest, Review, ReviewRequest } from "../types"

/** Sample reviews for the development demo session only (see get-reviews.ts). Saved in localStorage so the demo survives reloads. */
const STORE = "axire.demo.reviews"
const day = (offset: number) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}
const r = (id: string, customer: string, source: Review["source"], offset: number, rating: number, text: string, status: Review["status"], response = ""): Review => ({ id, customer, source, date: day(offset), rating, text, status, response })

const seedReviews: Review[] = [
  r("rv-1", "Isabella Moore", "Google", -2, 5, "The team was punctual, professional and left the property spotless.", "response_drafted", "Thank you, Isabella! We’re so glad the crew took care of your home."),
  r("rv-2", "Mia Davis", "Facebook", -3, 5, "Clear pricing, great communication, and a roof we’re proud of.", "responded", "Thanks so much, Mia — it was a pleasure working with you."),
  r("rv-3", "Oliver Brown", "Direct feedback", -4, 5, "Easy to book an inspection. The reminders were really helpful.", "needs_response"),
  r("rv-4", "James Wilson", "Google", -6, 4, "Good work overall. Scheduling took a couple of tries but the result is great.", "needs_response"),
  r("rv-5", "Olivia Chen", "Google", -9, 5, "Professional from start to finish.", "responded", "Thank you, Olivia!"),
  r("rv-6", "Daniel Brooks", "Facebook", -12, 3, "The repair was fine, but the invoice was confusing at first.", "needs_response"),
  r("rv-7", "Emma Thompson", "Google", -15, 5, "Fast, friendly, and fair. Highly recommend.", "responded", "We appreciate it, Emma!"),
]
const seedRequests: ReviewRequest[] = [
  { id: "rq-1", customer: "Olivia Chen", job: "Roof replacement", channel: "Email", timing: "2 hours after final payment", status: "sent", at: new Date(Date.now() - 86_400_000).toISOString() },
  { id: "rq-2", customer: "Isabella Moore", job: "Gutter system", channel: "Email", timing: "2 hours after final payment", status: "sent", at: new Date(Date.now() - 3 * 86_400_000).toISOString() },
  { id: "rq-3", customer: "Mia Davis", job: "Roof repair", channel: "Email", timing: "Next morning at 9:00 AM", status: "queued", at: new Date().toISOString() },
]

interface Db { reviews: Review[]; requests: ReviewRequest[] }
function load(): Db {
  try {
    const raw = localStorage.getItem(STORE)
    if (raw) return JSON.parse(raw) as Db
  } catch {
    /* fall back to the sample data */
  }
  return { reviews: seedReviews, requests: seedRequests }
}
const db = load()
const save = () => {
  try {
    localStorage.setItem(STORE, JSON.stringify(db))
  } catch {
    /* storage unavailable: changes last for this session only */
  }
}
const delay = () => new Promise((res) => setTimeout(res, 160))
const copy = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T

export async function listDemoReviews() { await delay(); return copy(db.reviews).sort((a, b) => b.date.localeCompare(a.date)) }
export async function listDemoRequests() { await delay(); return copy(db.requests).sort((a, b) => b.at.localeCompare(a.at)) }
export async function respondDemoReview(id: string, response: string, send: boolean): Promise<Review> {
  await delay()
  const rev = db.reviews.find((x) => x.id === id)
  if (!rev) throw new ApiError(404, "Review not found")
  if (rev.status === "responded") throw new ApiError(409, "You’ve already responded to this review.")
  if (response.trim().length < 5) throw new ApiError(422, "Write a short response first.")
  rev.response = response.trim()
  rev.status = send ? "responded" : "response_drafted"
  save()
  return copy(rev)
}
export async function queueDemoRequest(input: NewReviewRequest): Promise<ReviewRequest> {
  await delay()
  const req: ReviewRequest = { ...input, id: `rq-${Date.now().toString(36)}`, status: "queued", at: new Date().toISOString() }
  db.requests.unshift(req)
  save()
  return copy(req)
}

export async function addDemoReview(input: { customer: string; source: Review["source"]; rating: number; text: string }): Promise<Review> {
  await delay()
  if (input.rating < 1 || input.rating > 5) throw new ApiError(422, "Choose a star rating.")
  if (input.text.trim().length < 5) throw new ApiError(422, "Write a sentence or two about your experience.")
  const d = new Date()
  const review: Review = { id: `rv-${Date.now().toString(36)}`, customer: input.customer, source: input.source, date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`, rating: input.rating, text: input.text.trim(), status: "needs_response", response: "" }
  db.reviews.unshift(review)
  save()
  return copy(review)
}
