import { DownloadIcon } from "lucide-react"
import { env } from "@/app/config/env"
import { cn } from "@/lib/utils"

type Os = "mac" | "windows" | "linux" | null

function detectOs(): Os {
  const ua = navigator.userAgent
  if (/iPhone|iPad|iPod|Android/i.test(ua)) return null // phones install the PWA instead
  if (/Mac/i.test(ua)) return "mac"
  if (/Win/i.test(ua)) return "windows"
  if (/Linux|X11/i.test(ua)) return "linux"
  return null
}
const LABEL = { mac: "macOS", windows: "Windows", linux: "Linux" } as const

/** "Download the desktop app" for the visitor's OS. Hidden on phones and inside the desktop app itself. */
export function DownloadAppButton({ className, compact = false }: { className?: string; compact?: boolean }) {
  if (window.electronAPI) return null
  const os = detectOs()
  if (!os) return null
  const href = env.desktop[os] ?? env.desktop.releases
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Download Axirecode for ${LABEL[os]}`}
      className={cn("inline-flex h-10 cursor-pointer items-center gap-2 rounded-[11px] border border-input bg-secondary px-3.5 text-xs font-semibold text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring", className)}
    >
      <DownloadIcon aria-hidden className="size-4" />
      {compact ? "Desktop app" : `Download for ${LABEL[os]}`}
    </a>
  )
}
