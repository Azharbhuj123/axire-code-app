import { useState } from "react"
import { Link, useParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { toast } from "@/components/ui/toast"
import { BusinessClock } from "@/components/shared/business-clock"
import { EmptyState } from "@/components/shared/empty-state"
import { PageHeader } from "@/components/shared/page-header"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { articleById, articles } from "../articles"
import { TicketDialog } from "./ticket-dialog"

export default function ArticlePage() {
  const { articleId } = useParams()
  const [timezone, setTimezone] = useBusinessTimezone()
  const [contacting, setContacting] = useState(false)
  const article = articleById(articleId)
  const related = article ? articles.filter((a) => a.category === article.category && a.id !== article.id) : []
  return (
    <>
      <PageHeader title="Support center" description="Answers first. People when you need them." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <div className="mb-5"><Button variant="secondary" className="w-[170px]" nativeButton={false} render={<Link to="/support" />}>← Help center</Button></div>
      {!article ? <EmptyState title="We couldn’t find that article" description="It may have moved. Search the help center instead." /> : (
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <Card className="gap-0 p-7">
            <p className="text-[10px] font-semibold tracking-wide text-success uppercase">{article.category}</p>
            <h2 className="mt-3 text-[28px] leading-9 font-semibold tracking-tight">{article.title}</h2>
            <p className="mt-3 text-[13px] text-muted-foreground">{article.summary}</p>
            <ol className="mt-6 space-y-4">
              {article.body.map((p, i) => <li key={i} className="flex gap-4 text-[13px] leading-6"><span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-muted text-[11px] font-semibold">{i + 1}</span><span>{p}</span></li>)}
            </ol>
            <Button className="mt-7 w-fit" nativeButton={false} render={<Link to={article.link.to} />}>{article.link.label}</Button>
            <hr className="my-7 border-border" />
            <p className="text-xs font-semibold">Was this helpful?</p>
            <div className="mt-3 flex gap-3"><Button variant="secondary" size="sm" onClick={() => toast.add({ title: "Thanks for the feedback!" })}>Yes</Button><Button variant="secondary" size="sm" onClick={() => setContacting(true)}>No, contact support</Button></div>
          </Card>
          <Card className="gap-0 p-6">
            <h3 className="text-[15px] font-semibold">More in {article.category}</h3>
            <ul className="mt-4 space-y-2">{related.length === 0 && <li className="text-xs text-muted-foreground">This is the only article here so far.</li>}{related.map((a) => <li key={a.id}><Link to={`/support/articles/${a.id}`} className="text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline">{a.title}</Link></li>)}</ul>
          </Card>
        </div>
      )}
      {contacting && <TicketDialog open onOpenChange={(o) => !o && setContacting(false)} initial={{ subject: article ? `Question about: ${article.title}` : "", category: "Question about the platform" }} />}
    </>
  )
}
