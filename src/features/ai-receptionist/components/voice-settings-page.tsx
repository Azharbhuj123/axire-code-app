import { useEffect, useState } from "react"
import { CheckIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/toast"
import { BusinessClock } from "@/components/shared/business-clock"
import { PageHeader } from "@/components/shared/page-header"
import { VoiceWaveform } from "@/components/shared/voice-waveform"
import { useAppDispatch, useAppSelector } from "@/app/store/hooks"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { agentConfigSaved, selectAgentConfig } from "@/store/slices/agent-slice"
import { cn } from "@/lib/utils"
import { languageOptions, languagesSchema, paceOptions, personalitySchema, voices, type AgentConfig } from "../schemas"
import { resolveGreeting } from "../summaries"
import { useAgentContext } from "../use-agent-context"
import { AiTabs } from "./ai-tabs"

type Draft = Pick<AgentConfig, "personality" | "languages">

const RATE = { slow: 0.85, natural: 1, fast: 1.2 } as const
const synth = typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null

function SwitchRow({ id, label, hint, checked, onChange }: { id: string; label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg bg-muted px-4 py-3">
      <label htmlFor={id} className="cursor-pointer">
        <span className="block text-xs font-semibold">{label}</span>
        {hint && <span className="block text-[11px] text-muted-foreground">{hint}</span>}
      </label>
      <Switch id={id} aria-label={label} className="cursor-pointer" checked={checked} onCheckedChange={onChange} />
    </div>
  )
}

export default function VoiceSettingsPage() {
  const dispatch = useAppDispatch()
  const saved = useAppSelector(selectAgentConfig)
  const ctx = useAgentContext()
  const [timezone, setTimezone] = useBusinessTimezone()

  const [draft, setDraft] = useState<Draft>({ personality: saved.personality, languages: saved.languages })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [speaking, setSpeaking] = useState(false)

  const dirty = JSON.stringify(draft) !== JSON.stringify({ personality: saved.personality, languages: saved.languages })
  const voice = voices.find((v) => v.value === draft.personality.voice) ?? voices[0]
  const sample = resolveGreeting(saved.greeting.script, { business: ctx.businessName, agent: draft.personality.voice })

  // Never leave the browser talking after the page is closed.
  useEffect(() => () => synth?.cancel(), [])

  const setPersonality = (patch: Partial<Draft["personality"]>) => setDraft((d) => ({ ...d, personality: { ...d.personality, ...patch } }))
  const setLanguages = (patch: Partial<Draft["languages"]>) => setDraft((d) => ({ ...d, languages: { ...d.languages, ...patch } }))

  const play = () => {
    if (!synth) return
    if (speaking) {
      synth.cancel()
      setSpeaking(false)
      return
    }
    synth.cancel()
    const u = new SpeechSynthesisUtterance(sample)
    u.rate = RATE[draft.personality.pace]
    u.lang = draft.languages.languages[0] === "Spanish" ? "es-US" : "en-US"
    u.onstart = () => setSpeaking(true)
    u.onend = () => setSpeaking(false)
    u.onerror = () => setSpeaking(false)
    synth.speak(u)
  }

  const save = () => {
    const p = personalitySchema.safeParse(draft.personality)
    const l = languagesSchema.safeParse(draft.languages)
    const next: Record<string, string> = {}
    if (!p.success) for (const i of p.error.issues) next[String(i.path[0])] = i.message
    if (!l.success) for (const i of l.error.issues) next[`lang:${String(i.path[0])}`] = i.message
    setErrors(next)
    if (!p.success || !l.success) return
    dispatch(agentConfigSaved({ ...saved, personality: p.data, languages: l.data }))
    toast.add({ title: "Voice settings saved." })
  }

  return (
    <>
      <PageHeader title="Voice settings" description="Choose how your agent sounds." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <AiTabs />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="space-y-6">
          <Card className="gap-0 p-6">
            <h2 className="text-[17px] font-semibold">Voice</h2>
            <p className="mt-1 text-xs text-muted-foreground">Callers hear this voice from the first word.</p>
            <div role="radiogroup" aria-label="Voice" className="mt-6 grid gap-3 sm:grid-cols-3">
              {voices.map((v) => {
                const on = v.value === draft.personality.voice
                return (
                  <button
                    key={v.value}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setPersonality({ voice: v.value })}
                    className={cn(
                      "relative cursor-pointer rounded-xl border p-4 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                      on ? "border-primary bg-accent" : "border-border bg-card hover:bg-muted",
                    )}
                  >
                    <span className="grid size-10 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{v.value[0]}</span>
                    <span className="mt-4 block text-sm font-semibold">{v.value}</span>
                    <span className="mt-0.5 block text-[11px] text-muted-foreground">{v.tone}</span>
                    {on && <CheckIcon aria-hidden className="absolute top-3 right-3 size-4 text-success" />}
                  </button>
                )
              })}
            </div>
          </Card>

          <Card className="gap-0 p-6">
            <h2 className="text-[17px] font-semibold">Speech</h2>
            <p className="mt-1 text-xs text-muted-foreground">Pace, interruptions and accent.</p>
            <div className="mt-6 space-y-5">
              <fieldset>
                <legend className="mb-2 text-[11px] font-semibold">Speaking pace</legend>
                <div role="radiogroup" aria-label="Speaking pace" className="inline-flex rounded-lg bg-muted p-1">
                  {paceOptions.map((o) => (
                    <button
                      key={o.value}
                      type="button"
                      role="radio"
                      aria-checked={draft.personality.pace === o.value}
                      onClick={() => setPersonality({ pace: o.value })}
                      className={cn(
                        "cursor-pointer rounded-md px-4 py-2 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        draft.personality.pace === o.value ? "bg-card font-semibold shadow-sm" : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="space-y-2">
                <label htmlFor="voice-language" className="text-[11px] font-semibold">
                  Language & accent
                </label>
                <Input id="voice-language" className="h-[42px] border-transparent bg-muted text-xs" aria-invalid={!!errors.language} value={draft.personality.language} onChange={(e) => setPersonality({ language: e.target.value })} />
                {errors.language && <p role="alert" className="text-xs text-destructive">{errors.language}</p>}
              </div>
              <SwitchRow id="voice-interrupt" label="Allow callers to interrupt" hint="The agent stops talking as soon as the caller speaks." checked={draft.personality.interruption} onChange={(interruption) => setPersonality({ interruption })} />
            </div>
          </Card>

          <Card className="gap-0 p-6">
            <h2 className="text-[17px] font-semibold">Languages & disclosure</h2>
            <p className="mt-1 text-xs text-muted-foreground">What the agent speaks and what callers are told.</p>
            <div className="mt-6 space-y-5">
              <fieldset>
                <legend className="mb-2 text-[11px] font-semibold">Languages</legend>
                <div className="flex flex-wrap gap-3">
                  {languageOptions.map((o) => {
                    const on = draft.languages.languages.includes(o.value)
                    return (
                      <label key={o.value} className="flex cursor-pointer items-center gap-2 rounded-lg bg-muted px-3.5 py-2.5 text-xs font-medium">
                        <Checkbox
                          checked={on}
                          onCheckedChange={(checked) =>
                            setLanguages({ languages: checked ? [...draft.languages.languages, o.value] : draft.languages.languages.filter((l) => l !== o.value) })
                          }
                          className="cursor-pointer"
                        />
                        {o.label}
                      </label>
                    )
                  })}
                </div>
                {errors["lang:languages"] && <p role="alert" className="mt-2 text-xs text-destructive">{errors["lang:languages"]}</p>}
              </fieldset>
              <SwitchRow id="voice-disclose" label="Identify as AI at the start of every call" checked={draft.languages.discloseAi} onChange={(discloseAi) => setLanguages({ discloseAi })} />
              <SwitchRow id="voice-record" label="Record only with customer consent" checked={draft.languages.recordWithConsent} onChange={(recordWithConsent) => setLanguages({ recordWithConsent })} />
            </div>
          </Card>
        </div>

        <section className="rounded-xl bg-inverse p-6 text-inverse-foreground xl:sticky xl:top-0" aria-label="Voice preview">
          <p className="text-[10px] font-semibold tracking-wide text-primary uppercase">Voice preview</p>
          <h2 className="mt-4 text-[22px] leading-7 font-semibold tracking-tight">{voice.value}</h2>
          <p className="mt-1 text-xs">
            {voice.tone} · {draft.personality.language}
          </p>
          <div className="my-6 flex justify-center">
            <VoiceWaveform count={31} barWidth={5} gap={6} maxHeight={96} active={speaking} />
          </div>
          <p className="rounded-lg bg-white/10 px-4 py-3 text-xs leading-5">“{sample}”</p>
          <Button className="mt-6 w-[150px]" variant="secondary" onClick={play} disabled={!synth}>
            {speaking ? "Stop" : "Play sample"}
          </Button>
          <p className="mt-4 mb-6 text-[10px] leading-4 text-inverse-foreground/80">
            {synth
              ? "Preview uses your browser’s speech engine, so the sound approximates the pace and language. Calls use the selected voice."
              : "Your browser doesn’t support speech preview."}
          </p>

          {/* Save lives at the bottom of the box so it stays next to what it applies to. */}
          <div className="border-t border-white/15 pt-5">
            <div className="mb-4 flex min-h-[25px] items-center justify-between gap-3">
              <p className="text-xs font-semibold">Save your voice settings</p>
              {dirty ? <Badge variant="warning" className="h-[25px] text-[10px]">Unsaved changes</Badge> : <span className="text-[11px] text-inverse-foreground/70">All changes saved</span>}
            </div>
            <Button className="w-full" disabled={!dirty} onClick={save}>
              Save voice settings
            </Button>
          </div>
        </section>
      </div>
    </>
  )
}
