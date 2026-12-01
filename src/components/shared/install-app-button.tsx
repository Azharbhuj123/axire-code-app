import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"

interface InstallEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

/** "Install app" for Chrome/Edge/Android. iOS has no install prompt, so it shows the Share → Add to Home Screen hint. Hidden when already installed or inside the desktop app. */
export function InstallAppButton() {
  const [evt, setEvt] = useState<InstallEvent | null>(null)
  const [installed, setInstalled] = useState(() => window.matchMedia("(display-mode: standalone)").matches || !!window.electronAPI)
  useEffect(() => {
    const onPrompt = (e: Event) => { e.preventDefault(); setEvt(e as InstallEvent) }
    const onInstalled = () => { setInstalled(true); setEvt(null) }
    window.addEventListener("beforeinstallprompt", onPrompt)
    window.addEventListener("appinstalled", onInstalled)
    return () => { window.removeEventListener("beforeinstallprompt", onPrompt); window.removeEventListener("appinstalled", onInstalled) }
  }, [])
  if (installed) return null
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent)
  if (evt) return <Button variant="secondary" onClick={async () => { await evt.prompt(); await evt.userChoice; setEvt(null) }}>Install app</Button>
  if (ios) return <p className="text-xs text-muted-foreground">To install on iPhone or iPad: tap Share, then “Add to Home Screen”.</p>
  return null
}
