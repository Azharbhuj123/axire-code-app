import { Link } from "react-router-dom"
import { pageTabBarClass, pageTabClass } from "@/components/layouts/page-tab-styles"

const tabs = [
  { to: "/customers", label: "Directory" },
  { to: "/customers/properties", label: "Properties" },
  { to: "/customers/insights", label: "Customer insights" },
] as const

export function CustomerTabs({ active }: { active: (typeof tabs)[number]["to"] }) {
  return (
    <nav aria-label="Customer views" className={pageTabBarClass}>
      {tabs.map((t) => (
        <Link key={t.to} to={t.to} aria-current={active === t.to ? "page" : undefined} className={pageTabClass(active === t.to)}>
          {t.label}
        </Link>
      ))}
    </nav>
  )
}
