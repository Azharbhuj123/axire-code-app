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

/** Drawn as a CSS mask so the glyph takes the surrounding text colour and follows the light/dark theme. */
export function Icon({ name, size = 18, className }: { name: IconName; size?: number; className?: string }) {
  const url = `url("${icons[name]}")`
  return (
    <span
      aria-hidden
      data-icon={name}
      className={cn("inline-block shrink-0 bg-current select-none", className)}
      style={{ width: size, height: size, WebkitMask: `${url} center / contain no-repeat`, mask: `${url} center / contain no-repeat` }}
    />
  )
}
