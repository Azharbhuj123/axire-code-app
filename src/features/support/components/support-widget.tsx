import { useEffect, useState } from "react"
import { Maximize2Icon, Minimize2Icon } from "lucide-react"
import { useLocation } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "@/app/store/hooks"
import { chatCleared, selectSupport, widgetToggled } from "@/store/slices/support-slice"
import { Icon } from "@/components/shared/icon"
import { cn } from "@/lib/utils"
import { AssistantChat } from "./assistant-chat"

/** Floating assistant, available on every page except the Support Center (which has its own chat). */
export function SupportWidget() {
  const dispatch = useAppDispatch()
  const { open, messages } = useAppSelector(selectSupport)
  const { pathname } = useLocation()
  const onSupport = pathname.startsWith("/support")
  const [big, setBig] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && dispatch(widgetToggled(false))
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, dispatch])

  if (onSupport) return null
  return (
    <div className="fixed right-4 bottom-[calc(var(--tabbar-gap)+var(--tabbar-h)+12px)] z-40 md:right-5 md:bottom-5 flex flex-col items-end gap-3">
      {open && (
        <section role="dialog" aria-label="Axire assistant" className={cn("flex origin-bottom-right flex-col overflow-hidden rounded-3xl border border-border bg-background shadow-xl animate-in fade-in-0 zoom-in-95 slide-in-from-bottom-2 duration-300 motion-reduce:animate-none transition-[width,height] ease-out", big ? "h-[min(760px,calc(100svh-7rem))] w-[min(720px,calc(100vw-2.5rem))]" : "h-[min(600px,calc(100svh-11rem))] w-[min(400px,calc(100vw-2.5rem))]")}>
          <header className="flex items-center justify-between gap-3 bg-primary px-4 py-4 text-primary-foreground">
            <div className="flex items-center gap-3">
              <span className="relative grid size-10 place-items-center rounded-full bg-inverse text-inverse-foreground">
                <Icon name="spark" size={18} className="text-primary" />
                <span aria-hidden className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-primary bg-success" />
              </span>
              <div><p className="text-sm font-semibold">Axire assistant</p><p className="text-[11px] text-primary-foreground/70">Online · usually replies instantly</p></div>
            </div>
            <div className="flex items-center gap-1">
              {messages.length > 1 && <button type="button" onClick={() => dispatch(chatCleared())} className="h-8 cursor-pointer rounded-lg px-2.5 text-[11px] font-semibold text-primary-foreground outline-none hover:bg-black/10 focus-visible:ring-2 focus-visible:ring-ring">New chat</button>}
            <button type="button" aria-label={big ? "Make the assistant smaller" : "Open the assistant in a bigger window"} aria-pressed={big} onClick={() => setBig((b) => !b)} className="hidden size-8 cursor-pointer place-items-center rounded-lg outline-none hover:bg-black/10 focus-visible:ring-2 focus-visible:ring-ring md:grid">{big ? <Minimize2Icon aria-hidden size={16} /> : <Maximize2Icon aria-hidden size={16} />}</button>
            <button type="button" aria-label="Close assistant" onClick={() => dispatch(widgetToggled(false))} className="grid size-8 cursor-pointer place-items-center rounded-lg outline-none hover:bg-black/10 focus-visible:ring-2 focus-visible:ring-ring"><Icon name="close" size={16} /></button>
            </div>
          </header>
          <AssistantChat className="flex-1" onNavigate={() => dispatch(widgetToggled(false))} />
        </section>
      )}
      <button
        type="button"
        aria-label={open ? "Close assistant" : "Open the Axire assistant"}
        aria-expanded={open}
        onClick={() => dispatch(widgetToggled())}
        className="grid size-14 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground shadow-lg outline-none transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <Icon name={open ? "close" : "spark"} size={22} />
      </button>
    </div>
  )
}
