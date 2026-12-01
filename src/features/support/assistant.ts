import { articles, type Article } from "./articles"

export interface ChatMessage {
  id: string
  role: "user" | "assistant"
  text: string
  /** Help articles the answer is based on. */
  sources?: string[]
  /** Offer to hand over to a person. */
  handoff?: boolean
}

const stop = new Set(["the", "a", "an", "to", "of", "and", "or", "is", "are", "how", "do", "i", "my", "me", "can", "what", "where", "when", "why", "it", "in", "on", "for", "with", "this", "that", "you", "your", "does", "get", "use", "set", "up"])
const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length > 1 && !stop.has(w))
const stem = (w: string) => w.replace(/(ing|ed|es|s)$/, "")

function score(a: Article, q: string[]) {
  const title = words(a.title).map(stem)
  const keys = a.keywords.map(stem)
  const body = words(`${a.summary} ${a.body.join(" ")}`).map(stem)
  let n = 0
  for (const raw of q) {
    const w = stem(raw)
    if (title.includes(w)) n += 4
    if (keys.includes(w)) n += 3
    if (body.includes(w)) n += 1
  }
  return n
}

export function searchArticles(query: string, limit = 5) {
  const q = words(query)
  if (q.length === 0) return []
  return articles.map((a) => ({ a, s: score(a, q) })).filter((x) => x.s > 0).sort((x, y) => y.s - x.s).slice(0, limit).map((x) => x.a)
}

/** Suggested questions for the page the person is on. */
export function suggestionsFor(pathname: string): string[] {
  const rules: [string, string[]][] = [
    ["/leads", ["How do I move a lead to another stage?", "How do I add a lead?"]],
    ["/customers", ["How do I find a customer?", "Where do I see a customer’s jobs and payments?"]],
    ["/calendar", ["How do I book an appointment?", "Can I reschedule or cancel a booking?"]],
    ["/quotations", ["How do I create and send a quotation?", "Can I save a quotation as a draft?"]],
    ["/contracts", ["How do I send a contract for signature?", "What does the audit history show?"]],
    ["/invoices", ["How do I collect a deposit?", "How do I record a refund?"]],
    ["/jobs", ["How do I complete a job?", "How do I assign a task?"]],
    ["/automations", ["How do I build a follow-up workflow?", "Why did my workflow fail?"]],
    ["/integrations", ["How do I connect Stripe?", "How do I test a connection?"]],
    ["/ai-receptionist", ["How do I change the AI greeting?", "How do I test what the AI will say?"]],
    ["/call-history", ["Where are my call transcripts?", "How do I open the lead from a call?"]],
    ["/settings", ["How do I invite a team member?", "How do permissions work?"]],
    ["/reviews", ["How do I ask for a review?", "How do I reply to a review?"]],
  ]
  return rules.find(([p]) => pathname.startsWith(p))?.[1] ?? ["How do I finish setting up?", "How do I configure my AI receptionist?", "How do I book an appointment?", "How do I connect an integration?"]
}

const id = () => Math.random().toString(36).slice(2, 10)

/**
 * Demo answer engine: matches the question to the help articles and replies from them.
 * A real backend (POST /support/chat) replaces this with a model that is grounded in the same articles.
 */
export function localAnswer(question: string): ChatMessage {
  const q = question.toLowerCase().trim()
  const reply = (text: string, extra: Partial<ChatMessage> = {}): ChatMessage => ({ id: id(), role: "assistant", text, ...extra })

  if (/^(hi|hello|hey|good (morning|afternoon|evening))\b/.test(q)) return reply("Hi! I’m the Axire assistant. Ask me how anything in the platform works, or pick a suggestion below.")
  if (/\b(thanks|thank you|cheers)\b/.test(q)) return reply("You’re welcome! Ask me anything else, or open a support request if you’d like a person to take a look.")
  if (/\b(human|person|agent|someone|representative|talk to|speak to|call me|ticket|support request)\b/.test(q)) return reply("Of course. I can open a support request with this conversation attached, and the team replies within 4 business hours.", { handoff: true })
  if (/\b(down|outage|not working|broken|error|bug|crash|stuck)\b/.test(q)) {
    const hits = searchArticles(question, 2)
    return reply("Sorry about that. First, check the Status tab for any incident. If everything is operational, I can open a support request with the details.", { sources: hits.map((a) => a.id), handoff: true })
  }

  const hits = searchArticles(question, 3)
  if (hits.length === 0) return reply("I couldn’t find that in the help articles. Try rephrasing, browse the help center, or I can pass this to the support team.", { handoff: true })
  const top = hits[0]
  const steps = top.body.slice(0, 3).map((s, i) => (top.body.length > 1 ? `${i + 1}. ${s}` : s)).join("\n")
  return reply(`${top.summary}\n\n${steps}${top.body.length > 3 ? "\n…and a little more in the full article." : ""}`, { sources: hits.map((a) => a.id) })
}

export const newMessage = (role: ChatMessage["role"], text: string): ChatMessage => ({ id: id(), role, text })
