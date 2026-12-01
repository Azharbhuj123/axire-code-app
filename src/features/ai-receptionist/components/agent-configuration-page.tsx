import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { toast } from "@/components/ui/toast"
import { BusinessClock } from "@/components/shared/business-clock"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Icon, type IconName } from "@/components/shared/icon"
import { PageHeader } from "@/components/shared/page-header"
import { useAppDispatch, useAppSelector } from "@/app/store/hooks"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { agentConfigSaved, selectAgentConfig } from "@/store/slices/agent-slice"
import type { AgentConfig, AgentSectionId } from "../schemas"
import { sectionDefs, type SectionDef } from "../section-defs"
import { sectionSummary } from "../summaries"
import { useAgentContext } from "../use-agent-context"
import { AiTabs } from "./ai-tabs"
import { SectionEditorDialog } from "./section-editor-dialog"

const sectionIcons: Record<string, IconName> = {
  personality: "spark", greeting: "mail", knowledge: "document", qualification: "check", hours: "clock",
  routing: "phone", emergency: "bell", booking: "calendar", languages: "link",
}

function SectionCard({ def, config, ctx, onEdit }: { def: SectionDef; config: AgentConfig; ctx: ReturnType<typeof useAgentContext>; onEdit: () => void }) {
  const lines = sectionSummary(def.id, config, ctx)
  return (
    <Card className="group gap-0 p-5 transition-shadow hover:shadow-md">
      <div className="flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-success">
          <Icon name={sectionIcons[def.id] ?? "settings"} size={18} />
        </span>
        <h2 className="text-[15px] font-semibold">{def.title}</h2>
      </div>
      <ul className="mt-4 space-y-1 text-xs leading-5 text-muted-foreground">
        {lines.map((l, i) => (
          <li key={i}>{l}</li>
        ))}
      </ul>
      <button
        type="button"
        onClick={onEdit}
        className="mt-auto w-fit cursor-pointer rounded-md pt-4 text-[11px] font-semibold text-success outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
      >
        {def.linkLabel(config)}
      </button>
    </Card>
  )
}

export default function AgentConfigurationPage() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const saved = useAppSelector(selectAgentConfig)
  const ctx = useAgentContext()
  const [timezone, setTimezone] = useBusinessTimezone()

  // Edits go into a draft; "Save agent settings" commits it.
  const [draft, setDraft] = useState<AgentConfig>(saved)
  const [editing, setEditing] = useState<SectionDef | null>(null)
  const [confirmLeave, setConfirmLeave] = useState(false)
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved)

  const applySection = (id: AgentSectionId, values: unknown) => {
    // Reviewing the knowledge base stamps the review date.
    const next = id === "knowledge" ? { ...(values as AgentConfig["knowledge"]), reviewedAt: new Date().toISOString() } : values
    setDraft((d) => ({ ...d, [id]: next }) as AgentConfig)
    setEditing(null)
  }

  const save = () => {
    dispatch(agentConfigSaved(draft))
    toast.add({ title: "Agent settings saved." })
  }

  return (
    <>
      <PageHeader title="Agent configuration" description="Every call. A great first impression." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <AiTabs />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        {dirty ? (
          <Button variant="secondary" className="w-[150px]" onClick={() => setConfirmLeave(true)}>
            ← AI overview
          </Button>
        ) : (
          <Button variant="secondary" className="w-[150px]" nativeButton={false} render={<Link to="/ai-receptionist" />}>
            ← AI overview
          </Button>
        )}
        <div className="flex items-center gap-3">
          {dirty && <Badge variant="warning" className="h-[25px] text-[10px]">Unsaved changes</Badge>}
          <Button className="w-[170px]" disabled={!dirty} onClick={save}>
            Save agent settings
          </Button>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {sectionDefs.map((def) => (
          <SectionCard key={def.id} def={def} config={draft} ctx={ctx} onEdit={() => setEditing(def)} />
        ))}
      </div>

      <SectionEditorDialog section={editing} config={draft} onClose={() => setEditing(null)} onSave={applySection} />
      <ConfirmDialog
        open={confirmLeave}
        onOpenChange={setConfirmLeave}
        title="Discard unsaved changes?"
        description="Your edits to the agent haven’t been saved. If you leave now they’ll be lost."
        confirmLabel="Discard changes"
        onConfirm={() => navigate("/ai-receptionist")}
      />
    </>
  )
}
