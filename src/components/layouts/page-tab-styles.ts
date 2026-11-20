import { cn } from "@/lib/utils"

export const pageTabBarClass = "mb-6 flex flex-wrap gap-3 rounded-xl border border-border bg-card p-5"

export const pageTabClass = (active: boolean) =>
  cn(
    "cursor-pointer rounded-lg px-3.5 py-2 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring",
    active ? "bg-primary text-primary-foreground" : "bg-card hover:bg-muted",
  )
