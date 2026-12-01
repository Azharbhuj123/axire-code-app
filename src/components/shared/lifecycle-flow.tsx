import { Fragment } from "react"
import { cn } from "@/lib/utils"
import type { LifecycleStage } from "@/app/config/lifecycle"

/** Figma: Lifecycle stages. Owner-control stages are inverted (dark with a lime step number). */
export function LifecycleFlow({ stages }: { stages: LifecycleStage[] }) {
  return (
    <ol className="flex flex-wrap items-center gap-x-3 gap-y-4">
      {stages.map((stage, i) => (
        <Fragment key={stage.id}>
          <li
            className={cn(
              "flex h-[104px] w-[222px] flex-col justify-between rounded-xl border p-4",
              stage.ownerControl ? "border-inverse bg-inverse text-inverse-foreground" : "border-border bg-card",
            )}
          >
            <span className={cn("text-[11px] font-semibold", stage.ownerControl ? "text-primary" : "text-success")}>
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="text-base font-semibold">{stage.title}</span>
          </li>
          {i < stages.length - 1 && (
            <span aria-hidden className="text-[19px] font-medium text-muted-foreground">
              →
            </span>
          )}
        </Fragment>
      ))}
    </ol>
  )
}
