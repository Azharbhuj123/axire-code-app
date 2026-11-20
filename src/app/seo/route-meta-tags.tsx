import { useEffect } from "react"
import { useLocation } from "react-router-dom"
import { DEFAULT_META, resolveMeta, SITE_NAME, SITE_TAGLINE } from "./route-meta"

function setTag(selector: string, create: () => HTMLElement, attr: string, value: string) {
  let el = document.head.querySelector<HTMLElement>(selector)
  if (!el) {
    el = create()
    document.head.appendChild(el)
  }
  el.setAttribute(attr, value)
}
const meta = (key: "name" | "property", name: string, content: string) =>
  setTag(`meta[${key}="${name}"]`, () => { const m = document.createElement("meta"); m.setAttribute(key, name); return m }, "content", content)

/** Applies the title, description, social and robots tags for the current route. Mounted once at the router root. */
export function RouteMeta() {
  const { pathname } = useLocation()
  useEffect(() => {
    const m = resolveMeta(pathname)
    const title = m.title === SITE_NAME ? `${SITE_NAME} · ${SITE_TAGLINE}` : `${m.title} · ${SITE_NAME}`
    const url = `${window.location.origin}${pathname}`
    document.title = title
    meta("name", "description", m.description)
    meta("name", "keywords", [...(m.keywords ?? []), ...(DEFAULT_META.keywords ?? [])].join(", "))
    meta("name", "robots", m.index ? "index, follow" : "noindex, nofollow")
    meta("property", "og:site_name", SITE_NAME)
    meta("property", "og:type", "website")
    meta("property", "og:title", title)
    meta("property", "og:description", m.description)
    meta("property", "og:url", url)
    meta("name", "twitter:card", "summary")
    meta("name", "twitter:title", title)
    meta("name", "twitter:description", m.description)
    setTag('link[rel="canonical"]', () => { const l = document.createElement("link"); l.rel = "canonical"; return l }, "href", url)
  }, [pathname])
  return null
}
