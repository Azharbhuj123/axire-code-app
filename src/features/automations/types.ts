import type { IconName } from "@/components/shared/icon"

export type WorkflowStatus = "active" | "paused" | "failed" | "draft"
export type StepKind = "trigger" | "condition" | "action" | "delay" | "next"

export const stepLabels: Record<StepKind, string> = { trigger: "TRIGGER", condition: "CONDITION", action: "ACTION", delay: "DELAY", next: "NEXT ACTION" }
export const stepIcons: Record<StepKind, IconName> = { trigger: "document", condition: "filter", action: "mail", delay: "clock", next: "bell" }

export interface WorkflowStep {
  id: string
  kind: StepKind
  title: string
  detail: string
  /** Email action settings. */
  sendTo?: string
  subject?: string
  message?: string
  stopIfAccepted?: boolean
}

export interface Workflow {
  id: string
  name: string
  status: WorkflowStatus
  /** e.g. "Demo" or "Provider disconnected". */
  note: string
  steps: WorkflowStep[]
}

export interface WorkflowRun {
  id: string
  workflowId: string
  workflowName: string
  /** ISO timestamp. */
  at: string
  status: "success" | "failed"
  log: { ok: boolean; text: string }[]
}

export interface FollowUp {
  id: string
  workflowName: string
  customer: string
  subject: string
  /** ISO timestamp. */
  sendAt: string
  status: "scheduled" | "cancelled"
}

export const workflowStatusLabel = (w: Workflow) =>
  w.status === "active" ? `Active${w.note ? ` · ${w.note}` : ""}` : w.status === "paused" ? "Paused" : w.status === "failed" ? `Failed${w.note ? ` · ${w.note}` : ""}` : "Draft"
