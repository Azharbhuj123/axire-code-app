import { cn } from "@/lib/utils"

export const pageTabBarClass = "mb-5 flex w-fit max-w-full gap-1 overflow-x-auto rounded-full border border-border bg-card p-1.5 backdrop-blur-xl"

export const pageTabClass = (active: boolean) =>
  cn(
    "shrink-0 cursor-pointer rounded-full px-4 whitespace-nowrap py-2 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring",
    active ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
  )
