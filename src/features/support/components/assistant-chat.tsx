import { useEffect, useRef, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { Icon } from "@/components/shared/icon"
import { useAppDispatch, useAppSelector } from "@/app/store/hooks"
import { chatCleared, messageAdded, selectSupport } from "@/store/slices/support-slice"
import { cn } from "@/lib/utils"
import { useAskAssistant } from "../api/get-support"
import { articleById } from "../articles"
import { newMessage, suggestionsFor, type ChatMessage } from "../assistant"
import { TicketDialog } from "./ticket-dialog"

/** The conversation with the Axire assistant. Used by the floating widget and the Support Center. */
export function AssistantChat({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
  const dispatch = useAppDispatch()
  const { messages } = useAppSelector(selectSupport)
  const { pathname } = useLocation()
  const ask = useAskAssistant()
  const [text, setText] = useState("")
  const [handoff, setHandoff] = useState(false)
  const end = useRef<HTMLDivElement>(null)

  useEffect(() => { end.current?.scrollIntoView({ block: "end" }) }, [messages.length, ask.isPending])

  const send = (question: string) => {
    const q = question.trim()
    if (!q || ask.isPending) return
    const user = newMessage("user", q)
    dispatch(messageAdded(user))
    setText("")
    ask.mutate({ question: q, history: [...messages, user], page: pathname }, {
      onSuccess: (m) => dispatch(messageAdded(m)),
      onError: () => toast.add({ title: "The assistant couldn’t answer", description: "Try again, or contact support." }),
    })
  }

  const transcript = messages.filter((m) => m.id !== "welcome").map((m) => `${m.role === "user" ? "Me" : "Assistant"}: ${m.text}`).join("\n\n")
  const lastQuestion = [...messages].reverse().find((m) => m.role === "user")?.text ?? ""
  const showSuggestions = messages.length <= 1

  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      <div className="thin-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4" role="log" aria-live="polite" aria-label="Conversation with the Axire assistant">
        {messages.map((m) => <Bubble key={m.id} m={m} onNavigate={onNavigate} onHandoff={() => setHandoff(true)} />)}
        {ask.isPending && (
          <div className="flex items-end gap-2" aria-label="The assistant is typing">
            <Avatar />
            <span className="flex items-center gap-1.5 rounded-2xl rounded-bl-md bg-muted px-4 py-3.5 text-muted-foreground"><span className="size-1.5 animate-bounce rounded-full bg-current" /><span className="size-1.5 animate-bounce rounded-full bg-current [animation-delay:120ms]" /><span className="size-1.5 animate-bounce rounded-full bg-current [animation-delay:240ms]" /></span>
          </div>
        )}
        {showSuggestions && (
          <div className="pt-2">
            <p className="mb-2 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Try asking</p>
            <div className="grid gap-2">
              {suggestionsFor(pathname).map((s) => (
                <button key={s} type="button" onClick={() => send(s)} className="group flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-card px-3.5 py-2.5 text-left text-xs font-medium outline-none transition-colors hover:border-foreground/30 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
                  {s}<Icon name="arrow" size={14} className="opacity-40 transition-[translate,opacity] duration-200 group-hover:translate-x-0.5 group-hover:opacity-100" />
                </button>
              ))}
            </div>
          </div>
        )}
        <div ref={end} />
      </div>
      <form className="flex items-center gap-2 border-t border-border p-3 pb-2" onSubmit={(e) => { e.preventDefault(); send(text) }}>
        <label className="sr-only" htmlFor="assistant-input">Ask the assistant</label>
        <input id="assistant-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask how anything works…" autoComplete="off" className="h-11 min-w-0 flex-1 rounded-full border border-transparent bg-muted px-4 text-xs outline-none placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:ring-1 focus-visible:ring-foreground" />
        <Button type="submit" aria-label="Send" className="size-11 rounded-full p-0" disabled={!text.trim() || ask.isPending}><Icon name="arrow" size={16} /></Button>
      </form>
      <div className="flex items-center justify-between gap-2 px-4 pb-3 text-[10px] text-muted-foreground">
        <span>Answers come from the help articles</span>
        <span className="flex gap-3">
          <button type="button" className="cursor-pointer underline-offset-2 hover:underline" onClick={() => setHandoff(true)}>Talk to a person</button>
          {messages.length > 1 && <button type="button" className="cursor-pointer underline-offset-2 hover:underline" onClick={() => dispatch(chatCleared())}>New chat</button>}
        </span>
      </div>
      {handoff && <TicketDialog open onOpenChange={(o) => !o && setHandoff(false)} initial={{ subject: lastQuestion.slice(0, 80), message: transcript ? `Conversation with the assistant:\n\n${transcript}`.slice(0, 1500) : "", category: "Question about the platform" }} />}
    </div>
  )
}

function Avatar() {
  return <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><Icon name="spark" size={13} /></span>
}

function Bubble({ m, onNavigate, onHandoff }: { m: ChatMessage; onNavigate?: () => void; onHandoff: () => void }) {
  const mine = m.role === "user"
  const sources = (m.sources ?? []).map(articleById).filter((a) => !!a)
  return (
    <div className={cn("flex items-end gap-2 animate-in fade-in-0 slide-in-from-bottom-1 duration-300 motion-reduce:animate-none", mine ? "justify-end" : "justify-start")}>
      {!mine && <Avatar />}
      <div className={cn("max-w-[84%] rounded-2xl px-3.5 py-2.5 text-xs leading-5", mine ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-muted")}>
        <p className="whitespace-pre-line">{m.text}</p>
        {sources.length > 0 && (
          <ul className="mt-3 space-y-1.5 border-t border-border pt-2.5">
            {sources.map((a) => (
              <li key={a.id}>
                <Link to={`/support/articles/${a.id}`} onClick={onNavigate} className="flex cursor-pointer items-center gap-1.5 font-medium text-success underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">
                  <Icon name="document" size={13} />{a.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
        {m.handoff && <Button variant="secondary" size="sm" className="mt-3" onClick={onHandoff}>Open a support request</Button>}
      </div>
    </div>
  )
}
