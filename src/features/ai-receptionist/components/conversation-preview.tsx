import { Link } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { formatClock, formatDuration } from "@/utils/format"
import type { AiOverview } from "../types"

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[9px] font-semibold tracking-wide text-muted-foreground uppercase">{label}</dt>
      <dd className="mt-1.5">{children}</dd>
    </div>
  )
}

/** Figma: Conversation preview. The most recent call, and what the AI pulled out of it. */
export function ConversationPreview({ call, isLoading }: { call?: AiOverview["recentCall"]; isLoading?: boolean }) {
  const [timezone] = useBusinessTimezone()
  return (
    <Card className="h-full gap-0 p-6">
      <h3 className="text-base font-semibold">A conversation that becomes a job</h3>

      {isLoading ? (
        <div className="mt-6 space-y-4">
          <Skeleton className="h-4 w-48" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : !call ? (
        <div className="grid place-items-center py-16 text-center">
          <p className="text-sm font-semibold">No calls yet</p>
          <p className="mt-1 max-w-[16rem] text-xs text-muted-foreground">When your AI receptionist takes its first call, the conversation shows up here.</p>
        </div>
      ) : (
        <>
          <p className="mt-3 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
            Recent call · {formatClock(call.startedAt, timezone).replace(/^0/, "")} · {formatDuration(call.durationSeconds)}
          </p>
          <hr className="my-5 border-border" />

          <Link to={`/call-history/${call.id}`} className="cursor-pointer text-[15px] font-semibold outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">
            {call.callerName}
          </Link>
          <p className="mt-1.5 text-xs text-muted-foreground">{call.subject}</p>

          <div className="mt-8 space-y-4">
            <p className="max-w-[88%] rounded-xl bg-muted px-4 py-4 text-[13px] leading-5">“{call.customerMessage}”</p>
            <p className="ml-auto max-w-[88%] rounded-xl bg-accent px-4 py-4 text-[13px] leading-5">“{call.aiResponse}”</p>
          </div>

          <Badge variant="success" className="mt-6 h-[25px] text-[10px]">
            AI-extracted details
          </Badge>
          <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6">
            <Field label="Service">
              <span className="text-[13px] font-medium">{call.details.service}</span>
            </Field>
            <Field label="Priority">
              <Badge variant="warning" className="h-[25px] text-[10px]">
                {call.details.priority}
              </Badge>
            </Field>
            <div className="col-span-2">
              <Field label="Property">
                <span className="text-[13px] font-medium">{call.details.property}</span>
              </Field>
            </div>
          </dl>
          <div className="mt-auto pt-8">
            <Button nativeButton={false} render={<Link to="/leads" />} className="w-[150px]">
              Open lead profile
            </Button>
          </div>
        </>
      )}
    </Card>
  )
}
