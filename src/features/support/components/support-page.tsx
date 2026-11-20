import { useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { pageTabBarClass, pageTabClass } from "@/components/layouts/page-tab-styles"
import { BusinessClock } from "@/components/shared/business-clock"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Icon, type IconName } from "@/components/shared/icon"
import { PageHeader } from "@/components/shared/page-header"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { cn } from "@/lib/utils"
import { useReplyTicket, useResolveTicket, useTickets } from "../api/get-support"
import { articles, categoryIcons, type ArticleCategory } from "../articles"
import { searchArticles } from "../assistant"
import type { Ticket } from "../types"
import { AssistantChat } from "./assistant-chat"
import { TicketDialog } from "./ticket-dialog"

const tabs = [
  { value: "help", label: "Help center" },
  { value: "requests", label: "My requests" },
  { value: "status", label: "System status" },
] as const
const stamp = (iso: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(iso))
const services = [
  ["AI receptionist", "Answering calls and bookings"], ["Voice & telephony", "Inbound and outbound calls"], ["Calendar sync", "Appointments and availability"],
  ["Email & SMS delivery", "Customer messages and reminders"], ["Payments", "Deposits, balances and refunds"], ["Dashboard & API", "App, reports and integrations"],
]

function TicketCard({ t }: { t: Ticket }) {
  const reply = useReplyTicket()
  const resolve = useResolveTicket()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState("")
  const fail = (e: Error) => toast.add({ title: "Couldn’t update the request", description: e.message })
  return (
    <Card className="gap-0 p-5">
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="flex w-full cursor-pointer items-start justify-between gap-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span><span className="block text-[13px] font-semibold">{t.subject}</span><span className="mt-1 block text-[11px] text-muted-foreground">{t.id} · {t.category} · {stamp(t.createdAt)}</span></span>
        <span className="flex shrink-0 items-center gap-2">{t.priority === "high" && <Badge variant="warning" className="h-[22px] text-[10px]">High</Badge>}<Badge variant={t.status === "resolved" ? "success" : "warning"} className="h-[22px] text-[10px] capitalize">{t.status}</Badge></span>
      </button>
      {open && (
        <div className="mt-4 border-t border-border pt-4">
          <ol className="space-y-3">
            {t.replies.map((r, i) => (
              <li key={i} className={cn("max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-5", r.from === "you" ? "ml-auto bg-primary/90 text-primary-foreground" : "bg-muted")}>
                <p className="whitespace-pre-line">{r.text}</p><p className="mt-1 text-[10px] opacity-70">{r.from === "you" ? "You" : "Support"} · {stamp(r.at)}</p>
              </li>
            ))}
          </ol>
          <div className="mt-4 space-y-3">
            <label htmlFor={`reply-${t.id}`} className="sr-only">Reply</label>
            <Textarea id={`reply-${t.id}`} rows={2} className="rounded-lg border-transparent bg-muted text-xs" placeholder="Write a reply…" value={text} onChange={(e) => setText(e.target.value)} />
            <div className="flex gap-3">
              <Button size="sm" disabled={reply.isPending || !text.trim()} onClick={() => reply.mutate({ id: t.id, text }, { onSuccess: () => setText(""), onError: fail })}>Send reply</Button>
              {t.status !== "resolved" && <Button variant="secondary" size="sm" disabled={resolve.isPending} onClick={() => resolve.mutate(t.id, { onSuccess: () => toast.add({ title: "Marked as resolved." }), onError: fail })}>Mark resolved</Button>}
            </div>
          </div>
        </div>
      )}
    </Card>
  )
}

export default function SupportPage() {
  const [timezone, setTimezone] = useBusinessTimezone()
  const [params, setParams] = useSearchParams()
  const tab = params.get("tab") ?? "help"
  const [q, setQ] = useState("")
  const [contacting, setContacting] = useState(false)
  const { data: tickets, isLoading, error, refetch } = useTickets()
  const results = q.trim() ? searchArticles(q, 8) : []
  const cats = [...new Set(articles.map((a) => a.category))] as ArticleCategory[]

  return (
    <>
      <PageHeader title="Support center" description="Answers first. People when you need them." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <nav aria-label="Support views" className={cn(pageTabBarClass, "mb-0")}>
          {tabs.map((t) => <button key={t.value} type="button" aria-current={tab === t.value ? "page" : undefined} className={pageTabClass(tab === t.value)} onClick={() => setParams(t.value === "help" ? {} : { tab: t.value }, { replace: true })}>{t.label}</button>)}
        </nav>
        <Button className="ml-auto w-[160px]" onClick={() => setContacting(true)}>Contact support</Button>
      </div>

      {tab === "help" ? (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="space-y-5">
            <Card className="gap-0 p-6">
              <h2 className="text-[22px] leading-7 font-semibold tracking-tight">How can we help?</h2>
              <label className="relative mt-4 block"><span className="sr-only">Search help articles</span><Icon name="search" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search help articles" className="h-11 w-full rounded-lg border border-transparent bg-muted pr-3 pl-10 text-xs outline-none placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:ring-1 focus-visible:ring-foreground" /></label>
              <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-xs">
                {[["Help articles", String(articles.length)], ["First reply", "≤ 4 business hours"], ["Platform status", "All systems operational"]].map(([k, v]) => (
                  <div key={k}><dt className="text-[10px] text-muted-foreground">{k}</dt><dd className="mt-0.5 font-semibold">{v}</dd></div>
                ))}
              </dl>
              {q.trim() && (
                <ul className="mt-4 divide-y divide-border">
                  {results.length === 0 && <li className="py-3 text-xs text-muted-foreground">No articles match “{q}”. Ask the assistant or contact support.</li>}
                  {results.map((a) => <li key={a.id}><Link to={`/support/articles/${a.id}`} className="block cursor-pointer rounded-md py-3 outline-none hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring"><span className="block text-[13px] font-semibold">{a.title}</span><span className="mt-0.5 block text-[11px] text-muted-foreground">{a.category} · {a.summary}</span></Link></li>)}
                </ul>
              )}
            </Card>
            <div className="grid gap-4 sm:grid-cols-2">
              {cats.map((c) => (
                <Card key={c} className="gap-0 p-4">
                  <div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-lg bg-accent text-success"><Icon name={categoryIcons[c] as IconName} size={18} /></span><h3 className="text-[14px] font-semibold">{c}</h3></div>
                  <ul className="mt-2.5 space-y-1">
                    {articles.filter((a) => a.category === c).map((a) => <li key={a.id}><Link to={`/support/articles/${a.id}`} className="block cursor-pointer text-xs text-muted-foreground underline-offset-2 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring">{a.title}</Link></li>)}
                  </ul>
                </Card>
              ))}
            </div>
          </div>
          <div className="space-y-5 xl:sticky xl:top-4">
          <Card className="gap-0 overflow-hidden p-0">
            <header className="flex items-center gap-3 bg-inverse px-5 py-4 text-inverse-foreground"><span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground"><Icon name="spark" size={18} /></span><div><p className="text-[14px] font-semibold">Axire assistant</p><p className="text-[10px] text-inverse-foreground/70">Instant answers about your platform</p></div></header>
            <AssistantChat className="h-[430px]" />
          </Card>
          <Card className="gap-0 p-5">
            <h3 className="text-[14px] font-semibold">Popular articles</h3>
            <ul className="mt-3 space-y-1.5">
              {articles.filter((a) => a.popular).slice(0, 5).map((a) => <li key={a.id}><Link to={`/support/articles/${a.id}`} className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground underline-offset-2 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring"><Icon name="document" size={13} />{a.title}</Link></li>)}
            </ul>
          </Card>
          <Card className="gap-0 p-5">
            <h3 className="text-[14px] font-semibold">Still stuck?</h3>
            <p className="mt-1.5 text-xs leading-5 text-muted-foreground">A person reads every request and replies within 4 business hours.</p>
            <Button variant="secondary" size="sm" className="mt-3 w-fit" onClick={() => setContacting(true)}>Contact support</Button>
          </Card>
          </div>
        </div>
      ) : tab === "requests" ? (
        error ? <ErrorState title="We couldn’t load your requests" description="Check your connection and try again." details={error.message} onRetry={() => void refetch()} /> : isLoading ? <Skeleton className="h-48" /> : !tickets || tickets.length === 0 ? (
          <div className="flex flex-col items-center"><EmptyState title="No requests yet" description="When you contact support, your conversation lives here." /><Button className="-mt-6 w-[170px]" onClick={() => setContacting(true)}>Contact support</Button></div>
        ) : <div className="space-y-3">{tickets.map((t) => <TicketCard key={t.id} t={t} />)}</div>
      ) : (
        <div className="space-y-5">
          <div className="rounded-2xl bg-inverse px-6 py-6 text-inverse-foreground"><h2 className="text-[26px] leading-8 font-semibold">All systems operational</h2><p className="mt-3 text-xs text-inverse-foreground/80">Sample status · Updated {stamp(new Date().toISOString())}</p></div>
          <Card className="gap-0 p-2">
            <ul className="divide-y divide-border">
              {services.map(([name, detail]) => <li key={name} className="flex items-center justify-between gap-4 px-4 py-3.5 text-xs"><span><span className="block font-semibold">{name}</span><span className="mt-0.5 block text-[10px] text-muted-foreground">{detail}</span></span><span className="flex items-center gap-4"><span className="text-muted-foreground tabular-nums">99.98% · 90 days</span><Badge variant="success" className="h-[22px] text-[10px]">● Operational</Badge></span></li>)}
            </ul>
          </Card>
          <p className="text-[11px] text-muted-foreground">Having trouble anyway? <button type="button" className="cursor-pointer underline" onClick={() => setContacting(true)}>Contact support</button>.</p>
        </div>
      )}
      {contacting && <TicketDialog open onOpenChange={(o) => !o && setContacting(false)} onCreated={() => setParams({ tab: "requests" })} />}
    </>
  )
}
