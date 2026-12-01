import { cn } from "@/lib/utils"

export const pageTabBarClass = "mb-5 flex w-fit max-w-full flex-wrap gap-1 rounded-full border border-border bg-card p-1.5 backdrop-blur-xl"

export const pageTabClass = (active: boolean) =>
  cn(
    "cursor-pointer rounded-full px-4 py-2 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring",
    active ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
  )
