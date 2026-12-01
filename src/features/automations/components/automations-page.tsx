import { useRef, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { cardTableHead, cardTablePanel } from "@/components/data-table/card-table-styles"
import { Dropdown } from "@/components/forms/dropdown"
import { pageTabBarClass, pageTabClass } from "@/components/layouts/page-tab-styles"
import { BusinessClock } from "@/components/shared/business-clock"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { Icon } from "@/components/shared/icon"
import { PageHeader } from "@/components/shared/page-header"
import { filledField } from "@/features/onboarding/field-styles"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { cn } from "@/lib/utils"
import { useCancelFollowUp, useFollowUps, useRuns, useRunWorkflow, useSaveWorkflow, useWorkflows } from "../api/get-automations"
import { stepIcons, stepLabels, workflowStatusLabel, type StepKind, type Workflow, type WorkflowRun, type WorkflowStep } from "../types"

const tabs = [
  { value: "workflows", label: "Workflows" },
  { value: "follow-ups", label: "Follow-ups" },
  { value: "runs", label: "Run history" },
] as const
const dot: Record<Workflow["status"], string> = { active: "bg-success", paused: "bg-warning", failed: "bg-destructive", draft: "bg-muted-foreground/50" }
const sendToOptions = ["Customer email", "Owner (Alex Morgan)", "Customer and owner"].map((v) => ({ value: v, label: v }))
const stamp = (iso: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(iso))

function Editor({ workflow, runs }: { workflow: Workflow; runs: WorkflowRun[] }) {
  const navigate = useNavigate()
  const save = useSaveWorkflow()
  const run = useRunWorkflow()
  const [steps, setSteps] = useState<WorkflowStep[]>(workflow.steps)
  const [selectedId, setSelectedId] = useState<string>(workflow.steps.find((s) => s.kind === "action")?.id ?? workflow.steps[0]?.id ?? "")
  const [justSaved, setJustSaved] = useState(false)
  const step = steps.find((s) => s.id === selectedId)
  const counter = useRef(0)
  const mine = runs.filter((r) => r.workflowId === workflow.id)
  const dirty = JSON.stringify(steps) !== JSON.stringify(workflow.steps)
  const patch = (p: Partial<WorkflowStep>) => { setJustSaved(false); setSteps((all) => all.map((s) => (s.id === selectedId ? { ...s, ...p } : s))) }
  const addStep = (kind: StepKind) => {
    const id = `s-new-${(counter.current += 1)}`
    const base: Record<StepKind, Partial<WorkflowStep>> = {
      trigger: {}, condition: { title: "New condition", detail: "Describe when this should continue" }, action: { title: "Send an email", detail: "Email · Personalized", sendTo: "Customer email", subject: "", message: "", stopIfAccepted: false },
      delay: { title: "Wait 1 business day", detail: "Respects business hours & timezone" }, next: { title: "Create a task", detail: "Assign to Alex Morgan" },
    }
    setJustSaved(false)
    setSteps((all) => [...all, { id, kind, title: "", detail: "", ...base[kind] } as WorkflowStep])
    setSelectedId(id)
  }
  const removeStep = () => {
    if (!step) return
    setJustSaved(false)
    setSteps((all) => all.filter((s) => s.id !== step.id))
    setSelectedId(steps.find((s) => s.id !== step.id)?.id ?? "")
  }
  const fail = (e: Error) => toast.add({ title: "Couldn’t update the workflow", description: e.message })

  const doSave = () => save.mutate({ id: workflow.id, patch: { steps } }, { onSuccess: () => { setJustSaved(true); toast.add({ title: "Workflow saved." }) }, onError: fail })
  const toggleActive = (on: boolean) => save.mutate({ id: workflow.id, patch: { status: on ? "active" : "paused" } }, { onSuccess: () => toast.add({ title: on ? "Workflow turned on." : "Workflow paused." }), onError: fail })
  const doRun = () => run.mutate(workflow.id, { onSuccess: (r) => navigate(`/automations/runs/${r.id}`), onError: fail })
  const isEmail = step?.kind === "action"

  return (
    <div className="space-y-5">
      <Card className="flex-row flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex flex-wrap items-center gap-4">
          <h2 className="text-[22px] leading-7 font-semibold tracking-tight">{workflow.name}</h2>
          <Badge variant={workflow.status === "active" ? "success" : workflow.status === "failed" ? "destructive" : "neutral"} className="h-[25px] text-[10px]">● {workflowStatusLabel(workflow)}</Badge>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
            <Switch checked={workflow.status === "active"} disabled={save.isPending} onCheckedChange={toggleActive} aria-label="Workflow on" />
            {workflow.status === "active" ? "On" : "Off"}
          </label>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" className="w-[150px]" disabled={run.isPending} onClick={doRun}>{run.isPending ? "Running…" : "Automation run"}</Button>
          <Button className="w-[160px]" disabled={!dirty || save.isPending} onClick={doSave}>{justSaved && !dirty ? "Workflow saved" : "Save workflow"}</Button>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Runs", String(mine.length), "All time"],
          ["Success rate", mine.length ? `${Math.round((mine.filter((r) => r.status === "success").length / mine.length) * 100)}%` : "—", mine.length ? `${mine.filter((r) => r.status === "failed").length} failed` : "No runs yet"],
          ["Last run", mine[0] ? stamp(mine[0].at) : "Never", mine[0] ? (mine[0].status === "success" ? "Completed" : "Failed") : "Run it to test"],
        ].map(([label, value, detail]) => (
          <Card key={label} className="gap-0 p-5">
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <p className="mt-2 text-2xl leading-8 font-semibold tracking-tight">{value}</p>
            <p className="mt-1.5 text-[11px] text-muted-foreground">{detail}</p>
          </Card>
        ))}
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="gap-0 p-6">
          <h3 className="text-[17px] font-semibold">Workflow canvas</h3>
          <p className="mt-1.5 text-xs text-muted-foreground">Trigger → condition → action → delay → next action. Select a step to edit it.</p>
          <ol className="mt-6 space-y-0">
            {steps.map((s, i) => (
              <li key={s.id}>
                {i > 0 && <div className="flex justify-center py-1.5 text-muted-foreground"><Icon name="chevron" size={16} className="rotate-90" /></div>}
                <button type="button" aria-pressed={s.id === selectedId} onClick={() => setSelectedId(s.id)} className={cn("flex w-full cursor-pointer items-center gap-4 rounded-xl border p-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring", s.id === selectedId ? "border-primary bg-accent/60" : "border-border bg-card hover:bg-muted/60")}>
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted"><Icon name={stepIcons[s.kind]} size={18} /></span>
                  <span className="min-w-0">
                    <span className="block text-[9px] font-semibold tracking-wide text-muted-foreground">{stepLabels[s.kind]}</span>
                    <span className="mt-1 block truncate text-[13px] font-semibold">{s.title}</span>
                    <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">{s.detail}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-5">
            <span className="mr-1 text-[11px] font-semibold">Add a step</span>
            {(["condition", "action", "delay", "next"] as StepKind[]).map((k) => (
              <Button key={k} variant="secondary" size="sm" onClick={() => addStep(k)}>+ {stepLabels[k].toLowerCase().replace(/^./, (c) => c.toUpperCase())}</Button>
            ))}
          </div>
        </Card>

        <Card className="gap-0 p-6">
          <h3 className="text-[17px] font-semibold">Edit {step ? step.kind === "next" ? "next action" : step.kind : "step"}</h3>
          {step && (
            <div className="mt-4 space-y-5">
              {isEmail && <Badge variant="success" className="h-[25px] w-fit text-[10px]">EMAIL REMINDER</Badge>}
              <div className="space-y-2">
                <label htmlFor="wf-title" className="block text-[11px] font-semibold">Step name</label>
                <Input id="wf-title" className={filledField} value={step.title} onChange={(e) => patch({ title: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label htmlFor="wf-detail" className="block text-[11px] font-semibold">Description</label>
                <Input id="wf-detail" className={filledField} value={step.detail} onChange={(e) => patch({ detail: e.target.value })} />
              </div>
              {isEmail && (
                <>
                  <div className="space-y-2">
                    <label htmlFor="wf-to" className="block text-[11px] font-semibold">Send to</label>
                    <Dropdown id="wf-to" className={filledField} value={step.sendTo ?? "Customer email"} onChange={(v) => patch({ sendTo: v })} options={sendToOptions} />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="wf-subject" className="block text-[11px] font-semibold">Subject</label>
                    <Input id="wf-subject" className={filledField} value={step.subject ?? ""} onChange={(e) => patch({ subject: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="wf-message" className="block text-[11px] font-semibold">Message preview</label>
                    <Textarea id="wf-message" rows={5} className="rounded-lg border-transparent bg-muted text-xs" value={step.message ?? ""} onChange={(e) => patch({ message: e.target.value })} />
                    <p className="text-[11px] text-muted-foreground">Use {"{{first_name}}"} and {"{{quote_number}}"} to personalise.</p>
                  </div>
                  <label className="flex cursor-pointer items-center justify-between gap-3 text-xs font-medium">
                    Stop automatically if accepted
                    <Switch checked={step.stopIfAccepted ?? false} onCheckedChange={(v) => patch({ stopIfAccepted: v })} />
                  </label>
                </>
              )}
              <div className="flex gap-3">
                <Button className="flex-1" disabled={!dirty || save.isPending} onClick={doSave}>{justSaved && !dirty ? "Workflow saved" : "Save workflow"}</Button>
                {step.kind !== "trigger" && <Button variant="secondary" onClick={removeStep}>Remove step</Button>}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}

export default function AutomationsPage() {
  const [timezone, setTimezone] = useBusinessTimezone()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const tab = params.get("tab") ?? "workflows"
  const picked = params.get("workflow")
  const { data: workflows, isLoading, error, refetch } = useWorkflows()
  const { data: runs } = useRuns()
  const { data: followUps } = useFollowUps()
  const cancel = useCancelFollowUp()

  const set = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "") next.delete(k)
      else next.set(k, v)
    }
    setParams(next, { replace: true })
  }
  const selected = workflows?.find((w) => w.id === picked) ?? workflows?.find((w) => w.id === "w-quote") ?? workflows?.[0]
  const activeCount = workflows?.filter((w) => w.status === "active").length ?? 0

  return (
    <>
      <PageHeader title="Automations" description="Less admin. More momentum." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <nav aria-label="Automation views" className={pageTabBarClass}>
        {tabs.map((t) => (
          <button key={t.value} type="button" aria-current={tab === t.value ? "page" : undefined} className={pageTabClass(tab === t.value)} onClick={() => set({ tab: t.value === "workflows" ? null : t.value })}>{t.label}</button>
        ))}
      </nav>

      {error ? (
        <ErrorState title="We couldn’t load automations" description="Check your connection and try again." details={error.message} onRetry={() => void refetch()} />
      ) : isLoading || !selected ? (
        <Skeleton className="h-[560px]" />
      ) : tab === "workflows" ? (
        <div className="grid items-start gap-5 xl:grid-cols-[260px_minmax(0,1fr)]">
          <Card className="gap-0 p-4">
            <h3 className="px-2 text-[15px] font-semibold">Your workflows</h3>
            <p className="mt-1 px-2 text-[11px] text-muted-foreground">{workflows!.length} workflows · {activeCount} active</p>
            <ul className="mt-3 space-y-0.5">
              {workflows!.map((w) => (
                <li key={w.id}>
                  <button type="button" aria-pressed={w.id === selected.id} onClick={() => set({ workflow: w.id })} className={cn("w-full cursor-pointer rounded-lg px-3 py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring", w.id === selected.id ? "bg-accent" : "hover:bg-muted")}>
                    <span className="block text-xs font-semibold">{w.name}</span>
                    <span className="mt-1 flex items-center gap-1.5 text-[10px] text-muted-foreground"><span className={cn("size-1.5 rounded-full", dot[w.status])} />{workflowStatusLabel(w)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
          <Editor key={selected.id} workflow={selected} runs={runs ?? []} />
        </div>
      ) : tab === "follow-ups" ? (
        !followUps || followUps.length === 0 ? (
          <EmptyState title="No follow-ups scheduled" description="Automated follow-ups appear here before they send." />
        ) : (
          <div className={cn("overflow-x-auto", cardTablePanel)}>
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className={cardTableHead}><tr>{["Customer", "Message", "Workflow", "Sends", ""].map((h) => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {followUps.map((f) => (
                  <tr key={f.id}>
                    <td className="font-semibold">{f.customer}</td>
                    <td>{f.subject}</td>
                    <td>{f.workflowName}</td>
                    <td className="whitespace-nowrap">{f.status === "cancelled" ? <span className="text-muted-foreground">Cancelled</span> : stamp(f.sendAt)}</td>
                    <td className="text-right">{f.status === "scheduled" && <Button variant="secondary" size="sm" disabled={cancel.isPending} onClick={() => cancel.mutate(f.id, { onSuccess: () => toast.add({ title: "Follow-up cancelled." }) })}>Cancel</Button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : !runs || runs.length === 0 ? (
        <EmptyState title="No runs yet" description="Run a workflow to see its history." />
      ) : (
        <div className={cn("overflow-x-auto", cardTablePanel)}>
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className={cardTableHead}><tr>{["Workflow", "Started", "Steps", "Result"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {runs.map((r) => (
                <tr key={r.id} tabIndex={0} onClick={() => navigate(`/automations/runs/${r.id}`)} onKeyDown={(e) => e.key === "Enter" && navigate(`/automations/runs/${r.id}`)} className="cursor-pointer outline-none hover:[&>td]:bg-accent/60">
                  <td className="font-semibold">{r.workflowName}</td>
                  <td className="whitespace-nowrap text-muted-foreground">{stamp(r.at)}</td>
                  <td>{r.log.filter((l) => l.ok).length} of {r.log.length} completed</td>
                  <td><Badge variant={r.status === "success" ? "success" : "destructive"} className="h-[22px] text-[10px]">{r.status === "success" ? "Success" : "Failed"}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-5 text-[11px] text-muted-foreground">Sample data · No external delivery or download takes place.</p>
    </>
  )
}
