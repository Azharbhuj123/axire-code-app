import { Link, NavLink, useNavigate } from "react-router-dom"
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarRail,
} from "@/components/ui/sidebar"
import { Icon } from "@/components/shared/icon"
import logo from "@/assets/brand/axirecode-logo-clean.png"
import mark from "@/assets/brand/axirecode-mark.png"
import { navSections } from "@/app/config/navigation"
import { env } from "@/app/config/env"
import { useAppDispatch, useAppSelector } from "@/app/store/hooks"
import { queryClient } from "@/app/providers/query-client"
import { selectUser, signedOut } from "@/store/slices/auth-slice"
import { selectIsOnboardingComplete } from "@/store/slices/onboarding-slice"
import { WorkspaceSelector } from "./workspace-selector"

export function AppSidebar() {
  const user = useAppSelector(selectUser)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const signOut = () => {
    dispatch(signedOut())
    queryClient.clear()
    navigate("/login", { replace: true })
  }
  const setupDone = useAppSelector(selectIsOnboardingComplete)
  const sections = navSections
    .map((s) => ({ ...s, items: s.items.filter((i) => (!i.roles || (user && i.roles.includes(user.role))) && !(i.setupOnly && setupDone)) }))
    .filter((s) => s.items.length > 0)

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="gap-4 p-4 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-0">
        <img src={logo} alt="Axirecode" className="h-[53px] w-full object-contain object-left group-data-[collapsible=icon]:hidden" />
        <img src={mark} alt="Axirecode" className="hidden size-10 object-contain group-data-[collapsible=icon]:block" />
        <WorkspaceSelector organization={user?.organization} />
      </SidebarHeader>
      <SidebarContent className="gap-0 px-2 group-data-[collapsible=icon]:px-0">
        {sections.map((section) => (
          <SidebarGroup key={section.label} className="p-1 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:py-1">
            <SidebarGroupLabel className="h-6 px-3 text-[9px] font-semibold tracking-wide text-muted-foreground uppercase">
              {section.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5 group-data-[collapsible=icon]:items-center">
                {section.items.map((item) => (
                  <SidebarMenuItem key={item.to}>
                    <NavLink to={item.to} end={item.to === "/"} className="block cursor-pointer group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
                      {({ isActive }) => (
                        <SidebarMenuButton
                          isActive={isActive}
                          tooltip={item.title}
                          render={<span />}
                          className="h-[34px] cursor-pointer gap-2.5 rounded-lg px-3 text-xs font-medium data-active:bg-primary data-active:text-primary-foreground group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
                        >
                          <Icon name={item.icon} />
                          <span className="group-data-[collapsible=icon]:hidden">{item.title}</span>
                          {item.badge && <span className="ml-auto text-[10px] font-semibold text-muted-foreground">{item.badge}</span>}
                        </SidebarMenuButton>
                      )}
                    </NavLink>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarFooter className="gap-1 border-t border-border p-4 group-data-[collapsible=icon]:hidden">
        {env.demoMode && (
          <>
            <p className="text-[11px] font-semibold text-success">●&nbsp; Demo workspace</p>
            <p className="text-[10px] text-muted-foreground">Sample data · No live connections</p>
          </>
        )}
        <Link to="/support" className="mt-2 text-[11px] font-medium text-muted-foreground hover:text-foreground">Help &amp; support&nbsp; →</Link>
        <button type="button" onClick={signOut} className="mt-3 flex h-10 cursor-pointer items-center gap-2.5 rounded-lg border border-border px-3 text-left text-xs font-semibold text-destructive outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring md:hidden">
          <Icon name="logout" size={16} className="icon-danger" />Sign out{user?.name ? ` · ${user.name.split(" ")[0]}` : ""}
        </button>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
