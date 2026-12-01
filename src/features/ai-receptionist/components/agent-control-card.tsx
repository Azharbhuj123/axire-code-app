import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { VoiceWaveform } from "@/components/shared/voice-waveform"
import { env } from "@/app/config/env"
import { useAppDispatch, useAppSelector } from "@/app/store/hooks"
import { agentActiveChanged, selectAgentActive, selectAgentConfig } from "@/store/slices/agent-slice"
import { formatPhone } from "../summaries"
import { voices } from "../schemas"
import { useAgentContext } from "../use-agent-context"
import { cn } from "@/lib/utils"

/** Figma: AI agent control. Status, the agent's identity, and the test and pause controls. */
export function AgentControlCard() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const active = useAppSelector(selectAgentActive)
  const config = useAppSelector(selectAgentConfig)
  const ctx = useAgentContext()
  const tone = voices.find((v) => v.value === config.personality.voice)?.tone

  return (
    <section className="relative flex min-h-[270px] flex-col justify-between gap-8 overflow-hidden rounded-xl bg-inverse p-6 text-inverse-foreground">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <span
            className={cn(
              "inline-flex h-[25px] items-center rounded-full px-2.5 text-[10px] font-medium",
              active ? "bg-primary text-primary-foreground" : "bg-white/15 text-inverse-foreground",
            )}
          >
            ● {active ? `Active${env.demoMode ? " · Demo agent" : ""}` : "Paused"}
          </span>
          <h2 className="mt-12 text-[27px] leading-8 font-semibold tracking-tight">
            Meet your hardest-working
            <br />
            team member.
          </h2>
          <p className="mt-5 text-xs">
            {config.personality.voice} · {tone} · {config.languages.languages.join(" + ")}
          </p>
          <p className="mt-3 text-xs">
            {ctx.businessNumber ? (
              <>
                Business number&nbsp; {formatPhone(ctx.businessNumber)}
              </>
            ) : (
              <>
                No number connected yet ·{" "}
                <Link to="/getting-started" className="cursor-pointer underline underline-offset-2 hover:text-primary">
                  Connect one
                </Link>
              </>
            )}
          </p>
        </div>
        <div className="flex items-center justify-center xl:pr-6">
          <VoiceWaveform count={45} barWidth={4} gap={0.89} maxHeight={104} active={active} className="hidden md:flex" />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Button className="w-[150px]" onClick={() => navigate("/ai-receptionist/test")}>
          Test a call
        </Button>
        <Button variant="secondary" className="w-[150px]" aria-pressed={!active} onClick={() => dispatch(agentActiveChanged(!active))}>
          {active ? "Pause agent" : "Resume agent"}
        </Button>
        <p className="ml-auto text-[9px] font-medium tracking-wide uppercase">Simulation · No live telephony</p>
      </div>
    </section>
  )
}
