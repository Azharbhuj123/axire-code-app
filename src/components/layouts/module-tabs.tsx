import { useLocation, useMatches } from "react-router-dom"
import { findModuleGroup } from "@/app/config/modules"
import type { RouteHandle } from "./breadcrumbs"
import { PageTabs } from "./page-tabs"

/** Contextual module tabs: the sibling pages of the current module group. */
export function ModuleTabs() {
  const group = findModuleGroup(useLocation().pathname)
  const hidden = useMatches().some((m) => (m.handle as RouteHandle | undefined)?.moduleTabs === false)
  if (hidden || !group || group.pages.length < 2) return null
  return <PageTabs label={group.label} tabs={group.pages.map((p) => ({ label: p.title, to: p.path }))} />
}
