import type { ReactNode } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function StatCard({ label, value, icon, isLoading }: { label: string; value?: ReactNode; icon?: ReactNode; isLoading?: boolean }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>{isLoading ? <Skeleton className="h-8 w-24" /> : <div className="text-2xl font-semibold">{value}</div>}</CardContent>
    </Card>
  )
}
