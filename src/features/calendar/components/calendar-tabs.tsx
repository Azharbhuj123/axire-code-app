import { Link } from "react-router-dom"
import { pageTabBarClass, pageTabClass } from "@/components/layouts/page-tab-styles"

const tabs = [
  { to: "/calendar", label: "Calendar" },
  { to: "/calendar/appointments", label: "Appointments" },
  { to: "/calendar/team", label: "Team availability" },
] as const

export function CalendarTabs({ active }: { active: (typeof tabs)[number]["to"] }) {
  return (
    <nav aria-label="Calendar views" className={pageTabBarClass}>
      {tabs.map((t) => (
        <Link key={t.to} to={t.to} aria-current={active === t.to ? "page" : undefined} className={pageTabClass(active === t.to)}>
          {t.label}
        </Link>
      ))}
    </nav>
  )
}
