import type { ReactNode } from "react"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { AnimatedValue } from "@/components/shared/animated-value"
import { Icon, type IconName } from "@/components/shared/icon"

interface Props {
  label: string
  value?: ReactNode
  detail?: ReactNode
  /** Top-right glyph. */
  icon?: IconName
  isLoading?: boolean
}

/** Figma: Data / Metric card. */
export function StatCard({ label, value, detail, icon, isLoading }: Props) {
  return (
    <Card data-stat className="gap-0 p-5">
      <div className="flex items-start justify-between">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        {icon && <Icon name={icon} />}
      </div>
      {isLoading ? <Skeleton className="mt-3 h-8 w-24" /> : <p className="mt-3 text-[30px] leading-9 font-[650] tracking-[-0.02em]">{typeof value === "string" || typeof value === "number" ? <AnimatedValue value={value} /> : value}</p>}
      {isLoading ? <Skeleton className="mt-3 h-3 w-40" /> : detail && <p className="mt-3 text-[11px] font-medium text-success">{detail}</p>}
    </Card>
  )
}
