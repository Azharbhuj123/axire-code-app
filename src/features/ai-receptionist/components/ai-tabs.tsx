import { Link, useLocation } from "react-router-dom"
import { pageTabBarClass, pageTabClass } from "@/components/layouts/page-tab-styles"

const tabs = [
  { label: "Overview", to: "/ai-receptionist", match: ["/ai-receptionist", "/ai-receptionist/test"] },
  { label: "Agent configuration", to: "/ai-receptionist/configuration", match: ["/ai-receptionist/configuration"] },
  { label: "Voice settings", to: "/voice-agent", match: ["/voice-agent"] },
  { label: "Conversations", to: "/conversations", match: ["/conversations"] },
]

/** Tabs shared by the AI Receptionist screens. The test simulation belongs to Overview. */
export function AiTabs() {
  const { pathname } = useLocation()
  return (
    <nav aria-label="AI Receptionist" className={pageTabBarClass}>
      {tabs.map((t) => {
        const active = t.match.includes(pathname)
        return (
          <Link key={t.to} to={t.to} aria-current={active ? "page" : undefined} className={pageTabClass(active)}>
            {t.label}
          </Link>
        )
      })}
    </nav>
  )
}
