import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { VoiceWaveform } from "@/components/shared/voice-waveform"
import { BusinessClock } from "@/components/shared/business-clock"
import { PageHeader } from "@/components/shared/page-header"
import { useAppSelector } from "@/app/store/hooks"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { selectAgentConfig } from "@/store/slices/agent-slice"
import { cn } from "@/lib/utils"
import { formatTimer } from "@/utils/format"
import { resolveGreeting } from "../summaries"
import { useAgentContext } from "../use-agent-context"
import { AiTabs } from "./ai-tabs"

const CALLER = { name: "Sarah Miller", first: "Sarah", phone: "+1 (512) 555-0183" }
const TICK_MS = 250
const SPEAKING_WINDOW_MS = 3200

interface ScriptLine {
  at: number
  speaker: "ai" | "caller"
  text: string
}

/** The scripted call. The agent's opening line is the greeting configured in Agent configuration. */
function buildScript(greeting: string): ScriptLine[] {
  return [
    { at: 0, speaker: "ai", text: greeting },
    { at: 3600, speaker: "caller", text: "Hail hit my roof last night. Can someone come look?" },
    { at: 7000, speaker: "ai", text: "Of course. Are you planning to file an insurance claim? I can arrange an inspection for 10 AM." },
    { at: 11600, speaker: "caller", text: "Yes. The address is 418 Oakridge Drive, Austin." },
    { at: 14600, speaker: "ai", text: "Thank you, Sarah. I’ll book a property visit and send you a confirmation." },
  ]
}

const details = [
  { label: "Service", value: "Roof inspection" },
  { label: "Priority", value: "High · Hail damage" },
  { label: "Property", value: "418 Oakridge Dr, Austin, TX" },
]

export default function TestResponsePage() {
  const [timezone, setTimezone] = useBusinessTimezone()
  const config = useAppSelector(selectAgentConfig)
  const ctx = useAgentContext()
  const agent = config.personality.voice

  const script = useMemo(() => buildScript(resolveGreeting(config.greeting.script, { business: ctx.businessName, agent })), [config.greeting.script, ctx.businessName, agent])
  const endMs = script[script.length - 1].at + SPEAKING_WINDOW_MS

  const [elapsed, setElapsed] = useState(0)
  const [complete, setComplete] = useState(false)
  const finished = elapsed >= endMs

  // The simulated clock runs until the script ends or the call is completed.
  useEffect(() => {
    if (complete || finished) return
    const id = setInterval(() => setElapsed((e) => Math.min(endMs, e + TICK_MS)), TICK_MS)
    return () => clearInterval(id)
  }, [complete, finished, endMs])

  const visible = script.filter((l) => l.at <= elapsed)
  const last = visible[visible.length - 1]
  const speaking = !complete && !finished && !!last && last.speaker === "ai" && elapsed - last.at < SPEAKING_WINDOW_MS

  const heading = complete ? "Demo call complete" : finished ? "Call finished" : speaking ? `${agent} is responding…` : `Listening to ${CALLER.first}…`
  const stateLabel = complete ? "Completed" : finished ? "Ready to complete" : speaking ? "Speaking" : "Listening"

  const restart = () => {
    setElapsed(0)
    setComplete(false)
  }

  return (
    <>
      <PageHeader title="Test response" description="Every call. A great first impression." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <AiTabs />

      <div className="mb-6 flex flex-wrap items-center gap-4">
        <Button variant="secondary" className="w-[150px]" nativeButton={false} render={<Link to="/ai-receptionist" />}>
          ← Exit simulation
        </Button>
        <Badge variant="success" className="h-[25px] text-[10px] uppercase">
          Prototype simulation · No real call
        </Badge>
      </div>

      <div className="grid items-stretch gap-6 lg:grid-cols-[minmax(0,544px)_minmax(0,1fr)]">
        <section className="flex min-h-[560px] flex-col justify-between rounded-xl bg-inverse p-8 text-inverse-foreground" aria-label="Simulated call">
          <div>
            <h2 className="text-[27px] leading-8 font-semibold tracking-tight" aria-live="polite">
              {heading}
            </h2>
            <p className="mt-10 text-sm font-medium">
              {CALLER.name} · {CALLER.phone}
            </p>
          </div>

          <div className="flex justify-center py-8">
            <VoiceWaveform count={35} barWidth={5} gap={8} maxHeight={128} active={speaking} />
          </div>

          <div>
            <p className="text-[15px] font-medium text-primary tabular-nums">
              {formatTimer(elapsed / 1000)} · {stateLabel}
            </p>
            <p className="mt-6 text-xs">
              Scripted call, transcript and extracted details.
              <br />
              No audio is transmitted or recorded.
            </p>
            <div className="mt-10">
              {complete ? (
                <Button className="w-[150px]" onClick={restart}>
                  Run again
                </Button>
              ) : (
                <Button className="w-[170px]" onClick={() => { setElapsed(endMs); setComplete(true) }}>
                  Complete demo call
                </Button>
              )}
            </div>
          </div>
        </section>

        <Card className="gap-0 p-6">
          <h2 className="text-xl font-semibold">Live conversation</h2>
          <p className="mt-2 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Simulated transcript</p>
          <ol className="mt-8 space-y-4" aria-live="polite" aria-relevant="additions">
            {visible.map((l, i) => {
              const isAi = l.speaker === "ai"
              return (
                <li key={i} className={cn("animate-in rounded-xl px-4 py-4 duration-300 fade-in slide-in-from-bottom-1", isAi ? "bg-accent" : "bg-muted")}>
                  <p className={cn("text-[9px] font-semibold tracking-wide uppercase", isAi ? "text-success" : "text-muted-foreground")}>{isAi ? `${agent} / AI` : CALLER.first}</p>
                  <p className="mt-3 text-[13px] leading-5">{l.text}</p>
                </li>
              )
            })}
          </ol>

          {complete && (
            <div className="mt-8 animate-in border-t border-border pt-6 duration-300 fade-in">
              <Badge variant="success" className="h-[25px] text-[10px]">
                AI-extracted details
              </Badge>
              <dl className="mt-5 grid gap-x-4 gap-y-5 sm:grid-cols-3">
                {details.map((d) => (
                  <div key={d.label}>
                    <dt className="text-[9px] font-semibold tracking-wide text-muted-foreground uppercase">{d.label}</dt>
                    <dd className="mt-1.5 text-[13px] font-medium">{d.value}</dd>
                  </div>
                ))}
              </dl>
              <Button variant="secondary" className="mt-6" nativeButton={false} render={<Link to="/ai-receptionist/configuration" />}>
                Adjust the agent
              </Button>
            </div>
          )}
        </Card>
      </div>
    </>
  )
}
