import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { onboardingSteps, TOTAL_STEPS, type StepId } from "../steps"

interface Props {
  completed: StepId[]
  current: StepId
  onSelect: (id: StepId) => void
}

/** Figma: Onboarding checklist. Progress is completed steps over total; only reachable steps are clickable. */
export function OnboardingChecklist({ completed, current, onSelect }: Props) {
  const percent = Math.round((completed.length / TOTAL_STEPS) * 100)
  return (
    <Card className="gap-0 p-6">
      <h2 className="text-xl font-semibold">Build your business OS</h2>
      <p className="mt-2 text-[11px] text-muted-foreground">About 10 minutes to a smarter workday.</p>

      <div
        role="progressbar"
        aria-label="Setup progress"
        aria-valuemin={0}
        aria-valuemax={TOTAL_STEPS}
        aria-valuenow={completed.length}
        className="mt-5 h-1.5 rounded-[3px] bg-muted"
      >
        <div className="h-full rounded-[3px] bg-primary transition-[width]" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-3 text-[11px] font-medium text-muted-foreground">
        {completed.length} of {TOTAL_STEPS} steps complete · {percent}%
      </p>

      <ol className="mt-8 space-y-1.5">
        {onboardingSteps.map((step, i) => {
          const done = completed.includes(step.id)
          const isCurrent = step.id === current
          const reachable = done || isCurrent
          return (
            <li key={step.id}>
              <button
                type="button"
                disabled={!reachable}
                aria-current={isCurrent ? "step" : undefined}
                onClick={() => onSelect(step.id)}
                className={cn(
                  "flex h-[39px] w-full items-center gap-3 rounded-lg px-3 text-left text-[11px] outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isCurrent ? "bg-accent font-semibold text-foreground" : "bg-card text-muted-foreground",
                  reachable && !isCurrent && "hover:bg-muted",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-semibold text-foreground",
                    done || isCurrent ? "bg-primary" : "bg-muted",
                  )}
                >
                  {done ? "✓" : i + 1}
                </span>
                <span className="truncate">
                  {step.title}
                  <span className="sr-only">{done ? " (complete)" : ""}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>

      <p className="mt-10 text-[10px] text-muted-foreground">Your progress is saved on this device.</p>
    </Card>
  )
}
