import { cn } from "@/lib/utils"

// Figma icon set (Axirecode / Component library). Files are exact exports from the design.
const files = import.meta.glob<string>("/src/assets/icons/*.svg", { eager: true, query: "?url", import: "default" })

const icons = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.split("/").pop()!.replace(".svg", ""), url]),
)

export type IconName =
  | "arrow" | "bell" | "calendar" | "chart" | "check" | "chevron" | "clock" | "close" | "dashboard"
  | "document" | "filter" | "grid" | "job" | "link" | "logout" | "mail" | "phone" | "play" | "plus"
  | "search" | "settings" | "spark" | "star" | "users" | "wallet" | "workflow"

export function Icon({ name, size = 18, className }: { name: IconName; size?: number; className?: string }) {
  return <img src={icons[name]} alt="" width={size} height={size} aria-hidden className={cn("shrink-0 select-none", className)} draggable={false} />
}
