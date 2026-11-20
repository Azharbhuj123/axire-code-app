import { Fragment } from "react"
import { Link, useMatches } from "react-router-dom"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"

export interface RouteHandle {
  /** Label shown in the breadcrumb trail. Routes without one are skipped. */
  crumb?: string
}

export function Breadcrumbs() {
  const crumbs = useMatches().flatMap((m) => {
    const crumb = (m.handle as RouteHandle | undefined)?.crumb
    return crumb ? [{ label: crumb, to: m.pathname }] : []
  })
  if (crumbs.length === 0) return null

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {crumbs.map((c, i) => (
          <Fragment key={c.to}>
            {i > 0 && <BreadcrumbSeparator />}
            <BreadcrumbItem>
              {i === crumbs.length - 1 ? <BreadcrumbPage>{c.label}</BreadcrumbPage> : <BreadcrumbLink render={<Link to={c.to} />}>{c.label}</BreadcrumbLink>}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
