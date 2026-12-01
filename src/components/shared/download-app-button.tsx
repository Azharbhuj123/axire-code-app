import { useEffect, useState } from "react"
import { DownloadIcon } from "lucide-react"
import { env } from "@/app/config/env"
import { cn } from "@/lib/utils"

type Os = "mac" | "windows" | "linux"

function detectOs(): Os | null {
  const ua = navigator.userAgent
  if (/iPhone|iPad|iPod|Android/i.test(ua)) return null // phones install the PWA instead
  if (/Mac/i.test(ua)) return "mac"
  if (/Win/i.test(ua)) return "windows"
  if (/Linux|X11/i.test(ua)) return "linux"
  return null
}
const LABEL = { mac: "macOS", windows: "Windows", linux: "Linux" } as const

/** "Download the desktop app": a direct link to the installer for the visitor's OS. Hidden on phones and inside the desktop app itself. */
export function DownloadAppButton({ className, compact = false }: { className?: string; compact?: boolean }) {
  // Intel vs Apple Silicon: Chromium can tell us; everything else gets the Apple Silicon build, which is most Macs.
  const [intelMac, setIntelMac] = useState(false)
  useEffect(() => {
    const uad = (navigator as Navigator & { userAgentData?: { getHighEntropyValues: (h: string[]) => Promise<{ architecture?: string }> } }).userAgentData
    uad?.getHighEntropyValues(["architecture"]).then((v) => setIntelMac(v.architecture === "x86")).catch(() => {})
  }, [])
  if (window.electronAPI) return null
  const os = detectOs()
  if (!os) return null
  const href = os === "mac" ? (intelMac ? env.desktop.macIntel : env.desktop.mac) : env.desktop[os]
  return (
    <a
      href={href}
      download
      aria-label={`Download Axirecode for ${LABEL[os]}`}
      className={cn("inline-flex h-10 cursor-pointer items-center gap-2 rounded-[11px] border border-input bg-secondary px-3.5 text-xs font-semibold text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring", className)}
    >
      <DownloadIcon aria-hidden className="size-4" />
      {compact ? "Desktop app" : `Download for ${LABEL[os]}`}
    </a>
  )
}
