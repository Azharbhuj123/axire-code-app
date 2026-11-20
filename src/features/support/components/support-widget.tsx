import { useEffect } from "react"
import { useLocation } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "@/app/store/hooks"
import { selectSupport, widgetToggled } from "@/store/slices/support-slice"
import { Icon } from "@/components/shared/icon"
import { AssistantChat } from "./assistant-chat"

/** Floating assistant, available on every page except the Support Center (which has its own chat). */
export function SupportWidget() {
  const dispatch = useAppDispatch()
  const { open } = useAppSelector(selectSupport)
  const { pathname } = useLocation()
  const onSupport = pathname.startsWith("/support")

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && dispatch(widgetToggled(false))
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, dispatch])

  if (onSupport) return null
  return (
    <div className="fixed right-4 bottom-20 z-40 md:right-5 md:bottom-5 flex flex-col items-end gap-3">
      {open && (
        <section role="dialog" aria-label="Axire assistant" className="flex h-[min(560px,calc(100svh-11rem))] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
          <header className="flex items-center justify-between gap-3 bg-inverse px-4 py-3.5 text-inverse-foreground">
            <div className="flex items-center gap-3">
              <span className="grid size-8 place-items-center rounded-full bg-primary text-primary-foreground"><Icon name="spark" size={16} /></span>
              <div><p className="text-[13px] font-semibold">Axire assistant</p><p className="text-[10px] text-inverse-foreground/70">Ask how anything works</p></div>
            </div>
            <button type="button" aria-label="Close assistant" onClick={() => dispatch(widgetToggled(false))} className="grid size-8 cursor-pointer place-items-center rounded-lg outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/40"><Icon name="close" size={16} className="invert" /></button>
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
