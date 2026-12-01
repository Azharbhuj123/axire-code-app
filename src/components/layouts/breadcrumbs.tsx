import { Fragment } from "react"
import { Link, useMatches } from "react-router-dom"
import { Icon } from "@/components/shared/icon"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"

export interface RouteHandle {
  /** Label shown in the breadcrumb trail. Routes without one are skipped. */
  crumb?: string
  /** Set false on pages that render their own tabs, so the module tabs don't duplicate them. */
  moduleTabs?: boolean
}

export function Breadcrumbs() {
  const crumbs = useMatches().flatMap((m) => {
    const crumb = (m.handle as RouteHandle | undefined)?.crumb
    return crumb ? [{ label: crumb, to: m.pathname }] : []
  })
  if (crumbs.length === 0) return null

  return (
    <Breadcrumb>
      <BreadcrumbList className="flex-nowrap gap-1 text-xs whitespace-nowrap sm:gap-1 sm:flex-nowrap">
        {crumbs.map((c, i) => (
          <Fragment key={`${i}-${c.label}`}>
            {i > 0 && <BreadcrumbSeparator><Icon name="chevron" size={14} /></BreadcrumbSeparator>}
            <BreadcrumbItem>
              {i === crumbs.length - 1 ? <BreadcrumbPage className="text-xs font-medium">{c.label}</BreadcrumbPage> : <BreadcrumbLink render={<Link to={c.to} />}>{c.label}</BreadcrumbLink>}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
