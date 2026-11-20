import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { BusinessClock } from "@/components/shared/business-clock"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { ApiError } from "@/services/api/client"
import { formatClock, formatDate, formatDuration } from "@/utils/format"
import { cn } from "@/lib/utils"
import { useCall } from "../api/get-calls"
import { handledByLabel, type CallDetail } from "../types"

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[9px] font-semibold tracking-wide text-muted-foreground uppercase">{label}</dt>
      <dd className="mt-1.5 text-xs font-medium">{value}</dd>
    </div>
  )
}

/** Steps a highlight through the transcript lines. Audio isn't connected, so this previews the script only. */
function useTranscriptPlayback(lineCount: number) {
  const [active, setActive] = useState(-1)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => {
      setActive((i) => {
        if (i + 1 >= lineCount) {
          setPlaying(false)
          return i
        }
        return i + 1
      })
    }, 1400)
    return () => clearInterval(id)
  }, [playing, lineCount])

  const toggle = () => {
    if (playing) return setPlaying(false)
    if (active + 1 >= lineCount) setActive(-1) // finished: restart
    setPlaying(true)
  }
  return { active, playing, toggle }
}

function RecordingAndTranscript({ call }: { call: CallDetail }) {
  const { active, playing, toggle } = useTranscriptPlayback(call.transcript.length)
  return (
    <Card className="gap-0 p-6">
      <h2 className="text-[15px] font-semibold">Call recording</h2>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <Button variant="secondary" className="min-w-[150px]" onClick={toggle} aria-pressed={playing}>
          {playing ? "Pause transcript" : "Play demo transcript"}
        </Button>
        <p className="text-[10px] text-muted-foreground">Audio not connected · Scripted transcript preview</p>
      </div>

      <hr className="my-5 border-border" />

      <h2 className="text-base font-semibold">Conversation transcript</h2>
      <ol className="mt-4 space-y-3">
        {call.transcript.map((line, i) => {
          const isAi = line.speaker === "ai"
          return (
            <li key={`${line.at}-${i}`} aria-current={i === active ? "true" : undefined} className={cn("-mx-3 rounded-lg px-3 py-1.5 transition-colors", i === active && "bg-accent")}>
              <p className={cn("text-[9px] font-semibold tracking-wide uppercase", isAi ? "text-success" : "text-muted-foreground")}>
                {line.at} · {isAi ? `${call.agentName} / AI` : call.callerName.split(" ")[0]}
              </p>
              <p className="mt-1 text-xs leading-5">{line.text}</p>
            </li>
          )
        })}
      </ol>
    </Card>
  )
}

function Summary({ call, timezone }: { call: CallDetail; timezone: string }) {
  const s = call.summary
  return (
    <Card className="gap-0 p-6">
      <Badge variant="success" className="h-[25px] w-fit text-[10px] uppercase">
        AI-generated summary
      </Badge>
      <h2 className="mt-4 text-[22px] leading-8 font-semibold tracking-tight">{s.headline}</h2>
      <p className="mt-3 text-[13px] leading-5 text-muted-foreground">{s.body}</p>
      <dl className="mt-6 space-y-4">
        <Field label="Service" value={s.service} />
        <Field label="Urgency" value={s.urgency} />
        <Field label="Property" value={s.property} />
        <Field label="Next action" value={s.nextAction} />
      </dl>
      <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4 rounded-xl bg-muted p-4">
        {[
          ["Caller", call.callerName],
          ["Duration", formatDuration(call.durationSeconds)],
          ["Handled by", handledByLabel[call.handledBy]],
          ["Source", call.source],
          ["Started", `${formatDate(call.startedAt, timezone)} · ${formatClock(call.startedAt, timezone)}`],
          ["Outcome", call.outcome],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="text-[9px] font-semibold tracking-wide text-muted-foreground uppercase">{k}</dt>
            <dd className="mt-1 text-xs font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-auto flex flex-wrap gap-3 pt-6">
        <Button nativeButton={false} render={<Link to="/leads" />} className="w-[150px]">
          Open lead profile
        </Button>
        <Button variant="secondary" nativeButton={false} render={<Link to="/calendar" />} className="w-[150px]">
          Book appointment
        </Button>
      </div>
    </Card>
  )
}

export default function CallDetailPage() {
  const { callId } = useParams()
  const navigate = useNavigate()
  const [timezone, setTimezone] = useBusinessTimezone()
  const { data: call, isLoading, error, refetch } = useCall(callId)

  return (
    <>
      <PageHeader title="Call detail" description="Every conversation, captured." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Button variant="secondary" className="w-[150px]" nativeButton={false} render={<Link to="/call-history" />}>
          ← All calls
        </Button>
        {call && (
          <Badge variant="success" className="h-[25px] text-[10px]">
            {handledByLabel[call.handledBy]} · {call.outcome}
          </Badge>
        )}
      </div>

      {error ? (
        <ErrorState
          title={error instanceof ApiError && error.status === 404 ? "We couldn’t find that call" : "We couldn’t load this call"}
          description={error instanceof ApiError && error.status === 404 ? "It may have been removed, or the link is wrong." : "Check your connection and try again."}
          details={error.message}
          onRetry={error instanceof ApiError && error.status === 404 ? () => navigate("/call-history") : () => void refetch()}
        />
      ) : isLoading || !call ? (
        <div className="space-y-6">
          <Skeleton className="h-9 w-96" />
          <div className="grid gap-6 lg:grid-cols-[1.83fr_1fr]">
            <Skeleton className="h-[480px]" />
            <Skeleton className="h-[480px]" />
          </div>
        </div>
      ) : (
        <>
          <h2 className="text-[25px] leading-8 font-semibold tracking-tight">
            {call.callerName} · {call.phone}
          </h2>
          <p className="mt-1.5 text-xs text-muted-foreground">
            {formatDate(call.startedAt, timezone)} · {formatClock(call.startedAt, timezone)} · {formatDuration(call.durationSeconds)} · {call.source}
          </p>
          <div className="mt-5 grid items-stretch gap-5 lg:grid-cols-[minmax(0,1.83fr)_minmax(0,1fr)]">
            <RecordingAndTranscript call={call} />
            <Summary call={call} timezone={timezone} />
          </div>
        </>
      )}
    </>
  )
}
