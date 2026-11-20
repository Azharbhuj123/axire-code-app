import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

/** Figma: Data / Table row. A bordered 16px-radius row; first cell semibold. */
export function RecordRow({ cells, className }: { cells: ReactNode[]; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-[72px] gap-y-2 rounded-xl border border-border bg-card p-5 text-[13px]", className)}>
      {cells.map((c, i) => (
        <span key={i} className={i === 0 ? "font-semibold" : undefined}>
          {c}
        </span>
      ))}
    </div>
  )
}
