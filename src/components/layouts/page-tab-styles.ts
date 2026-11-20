import { cn } from "@/lib/utils"

export const pageTabBarClass = "mb-5 flex w-fit max-w-full flex-wrap gap-1 rounded-xl border border-border bg-card p-1.5"

export const pageTabClass = (active: boolean) =>
  cn(
    "cursor-pointer rounded-lg px-4 py-2 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring",
    active ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-muted hover:text-foreground",
  )
