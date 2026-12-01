import { useEffect, useState } from "react"
import { CopyIcon, MinusIcon, SquareIcon, XIcon } from "lucide-react"
import { useLocation } from "react-router-dom"
import { Wordmark } from "@/components/shared/wordmark"

/** Custom title bar for the frameless desktop window on Windows and Linux. macOS keeps its native traffic lights. Renders nothing in a browser. */
export function TitleBar() {
  const api = window.electronAPI
  const [maximized, setMaximized] = useState(false)
  const [title, setTitle] = useState(document.title)
  const { pathname } = useLocation()
  useEffect(() => api?.onMaximizeChange?.(setMaximized), [api])
  // Route titles are set by <RouteMeta/> after render.
  useEffect(() => {
    const t = window.setTimeout(() => setTitle(document.title), 50)
    return () => window.clearTimeout(t)
  }, [pathname])
  if (!api || api.platform === "darwin") return null
  const btn = "grid h-9 w-11 cursor-pointer place-items-center text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
  return (
    <div className="glass-bar electron-drag fixed inset-x-0 top-0 z-[60] flex h-[var(--titlebar-h)] items-center justify-between border-b border-border bg-popover pl-3 select-none">
      <div className="flex min-w-0 items-center gap-2.5">
        <img src="/favicon-192.png" alt="" aria-hidden width={18} height={18} className="size-[18px] shrink-0" />
        <Wordmark className="hidden text-[13px] sm:inline" />
        <span className="truncate text-xs text-muted-foreground">· {title.split("·")[0].trim() || "Axirecode"}</span>
      </div>
      <div className="flex items-center">
        <button type="button" aria-label="Minimize window" onClick={() => api.minimize?.()} className={btn}><MinusIcon className="size-4" /></button>
        <button type="button" aria-label={maximized ? "Restore window" : "Maximize window"} onClick={() => api.toggleMaximize?.()} className={btn}>
          {maximized ? <CopyIcon className="size-3.5" /> : <SquareIcon className="size-3.5" />}
        </button>
        <button type="button" aria-label="Close window" onClick={() => api.close?.()} className={`${btn} hover:bg-destructive-muted hover:text-destructive`}><XIcon className="size-4" /></button>
      </div>
    </div>
  )
}
