import type { ReactNode } from "react"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

/** Figma: Data / Metric card. */
export function StatCard({ label, value, detail, isLoading }: { label: string; value?: ReactNode; detail?: ReactNode; isLoading?: boolean }) {
  return (
    <Card className="gap-3 p-5">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      {isLoading ? <Skeleton className="h-8 w-24" /> : <p className="text-[32px] leading-10 font-semibold">{value}</p>}
      {detail && <p className="text-[11px] text-success">{detail}</p>}
    </Card>
  )
}
