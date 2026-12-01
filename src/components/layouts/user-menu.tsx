import type { ReactNode } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Icon, type IconName } from "@/components/shared/icon"
import { useAppDispatch, useAppSelector } from "@/app/store/hooks"
import { selectUser, signedOut } from "@/store/slices/auth-slice"
import { queryClient } from "@/app/providers/query-client"
import { logoutFromApi } from "@/services/api/session"

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

interface MenuLink {
  label: string
  description: string
  to: string
  icon: IconName
}

const accountLinks: MenuLink[] = [
  { label: "Business profile", description: "Name, address and timezone", to: "/getting-started?tab=profile", icon: "users" },
  { label: "Settings", description: "Preferences and notifications", to: "/settings", icon: "settings" },
]
const workspaceLinks: MenuLink[] = [
  { label: "Team & permissions", description: "Invite people and set roles", to: "/team", icon: "users" },
  { label: "Subscription & billing", description: "Plan, invoices and usage", to: "/billing", icon: "wallet" },
]

const itemClass = "h-auto cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2"

function LinkItem({ link }: { link: MenuLink }) {
  return (
    <DropdownMenuItem className={itemClass} render={<Link to={link.to} />}>
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted">
        <Icon name={link.icon} />
      </span>
      <span className="min-w-0">
        <span className="block text-xs font-semibold">{link.label}</span>
        <span className="block truncate text-[11px] font-normal text-muted-foreground">{link.description}</span>
      </span>
    </DropdownMenuItem>
  )
}

function Section({ children }: { children: ReactNode }) {
  return <DropdownMenuGroup className="p-0">{children}</DropdownMenuGroup>
}

/** Header profile menu. */
export function UserMenu() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const user = useAppSelector(selectUser)
  const name = user?.name ?? "Account"

  const signOut = () => {
    void logoutFromApi()
    dispatch(signedOut())
    queryClient.clear()
    navigate("/login", { replace: true })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Open profile menu"
        className="group flex h-11 shrink-0 cursor-pointer items-center gap-3 rounded-lg py-1 pr-2 pl-1 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-muted"
      >
        <Avatar className="size-9">
          <AvatarFallback className="bg-gradient-to-br from-[#a9ce02] to-[#356013] text-xs font-semibold text-[#10150a]">{initialsOf(name) || "?"}</AvatarFallback>
        </Avatar>
        <span className="hidden min-w-0 xl:block">
          <span className="block max-w-36 truncate text-xs leading-4 font-semibold">{name}</span>
          {user?.role && <span className="block text-[10px] leading-4 text-muted-foreground capitalize">{user.role}</span>}
        </span>
        <Icon name="chevron" size={14} className="hidden rotate-90 transition-transform group-data-popup-open:-rotate-90 sm:block" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={8} className="w-72 rounded-xl p-1.5">
        {/* Identity */}
        <div className="flex items-center gap-3 px-2.5 py-3">
          <Avatar className="size-11">
            <AvatarFallback className="bg-primary text-sm font-semibold text-primary-foreground">{initialsOf(name) || "?"}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{name}</p>
            {user?.email && <p className="truncate text-[11px] text-muted-foreground">{user.email}</p>}
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {user?.role && (
                <Badge variant="success" className="h-5 px-2 text-[10px] capitalize">
                  {user.role}
                </Badge>
              )}
              {user?.organization?.name && <span className="truncate text-[10px] text-muted-foreground">{user.organization.name}</span>}
            </div>
          </div>
        </div>
        {!user && <p className="mx-2.5 mb-2 rounded-lg bg-muted px-3 py-2 text-[11px] text-muted-foreground">Sign in again to load your profile details.</p>}

        <DropdownMenuSeparator />
        <Section>
          {accountLinks.map((l) => (
            <LinkItem key={l.to} link={l} />
          ))}
        </Section>

        <DropdownMenuSeparator />
        <Section>
          {workspaceLinks.map((l) => (
            <LinkItem key={l.to} link={l} />
          ))}
        </Section>

        <DropdownMenuSeparator />
        <Section>
          <DropdownMenuItem className="h-9 cursor-pointer gap-3 rounded-lg px-2.5 text-xs" render={<Link to="/support" />}>
            <Icon name="mail" />
            Help & support
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" className="h-9 cursor-pointer gap-3 rounded-lg px-2.5 text-xs font-semibold" onClick={signOut}>
            <Icon name="logout" className="text-destructive" />
            Sign out
          </DropdownMenuItem>
        </Section>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
