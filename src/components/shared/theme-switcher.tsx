import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react"
import { useTheme, type ThemePreference } from "@/lib/theme"
import { cn } from "@/lib/utils"

const options: { value: ThemePreference; label: string; Icon: typeof SunIcon }[] = [
  { value: "light", label: "Light", Icon: SunIcon },
  { value: "dark", label: "Dark", Icon: MoonIcon },
  { value: "system", label: "System", Icon: MonitorIcon },
]

/** Light / Dark / System control. `compact` shows icons only (topbar); the default shows labels too (Settings). */
export function ThemeSwitcher({ compact = false, className }: { compact?: boolean; className?: string }) {
  const { preference, setPreference } = useTheme()
  return (
    <div role="radiogroup" aria-label="Colour theme" className={cn("inline-flex shrink-0 items-center gap-0.5 shrink-0 rounded-full border border-border bg-card p-1", className)}>
      {options.map(({ value, label, Icon }) => {
        const active = preference === value
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={`${label} theme`}
            title={`${label} theme`}
            onClick={() => setPreference(value)}
            className={cn(
              "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring",
              compact ? "size-8" : "h-9 px-3.5",
              active ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon aria-hidden className="size-4" />
            {!compact && label}
          </button>
        )
      })}
    </div>
  )
}
