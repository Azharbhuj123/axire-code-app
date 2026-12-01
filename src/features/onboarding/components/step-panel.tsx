import type { ReactNode } from "react"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TOTAL_STEPS } from "../steps"

interface Props {
  stepNumber: number
  eyebrow?: string
  title: string
  description: string
  children: ReactNode
  /** Left side of the footer row, e.g. "Nothing goes live until you're ready." */
  footnote?: string
  submitLabel?: string
  isSubmitting?: boolean
  onBack?: () => void
  /** Form id to submit; the submit button lives in the footer outside the form fields. */
  formId: string
}

/** Figma: Setup form card. Heading, fields, divider, then back / save actions. */
export function StepPanel({ stepNumber, eyebrow, title, description, children, footnote, submitLabel = "Save & continue", isSubmitting, onBack, formId }: Props) {
  const label = `STEP ${String(stepNumber).padStart(2, "0")}`
  return (
    <Card className="gap-0 p-8">
      {eyebrow ? (
        <Badge className="h-[25px] w-fit text-[10px]">
          {label} / {eyebrow}
        </Badge>
      ) : (
        <p className="text-[11px] font-semibold text-success">
          {label} / {TOTAL_STEPS}
        </p>
      )}
      <h2 className="mt-8 text-[28px] leading-9 font-semibold tracking-tight">{title}</h2>
      <p className="mt-2 text-[13px] text-muted-foreground">{description}</p>
      <div className="mt-10 space-y-6">{children}</div>
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-8">
        <p className="text-xs text-muted-foreground">{footnote}</p>
        <div className="ml-auto flex gap-4">
          {onBack && (
            <Button type="button" variant="secondary" className="w-[150px]" onClick={onBack}>
              Back
            </Button>
          )}
          <Button type="submit" form={formId} className="w-[150px]" disabled={isSubmitting}>
            {submitLabel}
          </Button>
        </div>
      </div>
    </Card>
  )
}
