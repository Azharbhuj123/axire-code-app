import { Link } from "react-router-dom"
import { Icon, type IconName } from "@/components/shared/icon"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import type { SessionUser } from "@/store/slices/auth-slice"

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

const links: { label: string; description: string; to: string; icon: IconName }[] = [
  { label: "Business profile", description: "Name, address and timezone", to: "/getting-started?tab=profile", icon: "users" },
  { label: "Team & permissions", description: "Invite people and set roles", to: "/team", icon: "users" },
  { label: "Subscription & billing", description: "Plan, invoices and usage", to: "/billing", icon: "wallet" },
  { label: "Settings", description: "Preferences and notifications", to: "/settings", icon: "settings" },
]

/**
 * The company card at the top of the sidebar. It opens a menu with the company's own pages. There is one company per sign-in, so the menu
 * shows the current one rather than offering a switch that could not go anywhere. Renders only when the API supplies the organization.
 */
export function WorkspaceSelector({ organization }: { organization: SessionUser["organization"] }) {
  if (!organization) return null
  const subtitle = [organization.location, organization.plan && `${organization.plan} plan`].filter(Boolean).join("   /   ")
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${organization.name}: open workspace menu`}
        className="group flex h-[60px] w-full cursor-pointer items-center justify-between rounded-[14px] border border-border bg-card px-3 text-left shadow-[inset_0_1px_0_rgba(255,255,255,.12)] outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-muted group-data-[collapsible=icon]:hidden"
      >
        <span className="min-w-0">
          <span className="block truncate text-xs font-semibold">{organization.name}</span>
          {subtitle && <span className="block truncate text-[10px] text-muted-foreground">{subtitle}</span>}
        </span>
        <Icon name="chevron" size={14} className="shrink-0 transition-transform group-data-popup-open:rotate-90" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" sideOffset={8} className="w-64 rounded-xl p-1.5">
        <div className="flex items-center gap-3 px-2.5 py-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-xs font-semibold text-primary-foreground">{initialsOf(organization.name) || "?"}</span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{organization.name}</p>
            {subtitle && <p className="truncate text-[11px] text-muted-foreground">{subtitle}</p>}
          </div>
          <Icon name="check" size={14} className="ml-auto shrink-0 text-primary" />
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuGroup className="p-0">
          {links.map((l) => (
            <DropdownMenuItem key={l.label} className="h-auto cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2" render={<Link to={l.to} />}>
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted">
                <Icon name={l.icon} />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-semibold">{l.label}</span>
                <span className="block truncate text-[11px] font-normal text-muted-foreground">{l.description}</span>
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
