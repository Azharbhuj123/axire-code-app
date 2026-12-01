import { Suspense } from "react"
import { Outlet, useLocation } from "react-router-dom"
import { ScrollArea } from "@/components/ui/scroll-area"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { RouteFallback } from "@/components/shared/route-fallback"
import { AppSidebar } from "./app-sidebar"
import { ModuleTabs } from "./module-tabs"
import { SupportWidget } from "@/features/support/components/support-widget"
import { MobileTabBar } from "./mobile-tab-bar"
import { Topbar } from "./topbar"
import { useCardTables } from "@/hooks/use-card-tables"

/**
 * The shell fills the viewport and never scrolls itself. The topbar stays put and only the
 * content area scrolls, with the native scrollbar hidden in favor of the custom one.
 */
export default function AppLayout() {
  const { pathname } = useLocation()
  useCardTables()
  return (
    <SidebarProvider className="h-svh min-h-0 overflow-hidden">
      <AppSidebar />
      <SidebarInset className="h-svh min-h-0 overflow-hidden">
        <Topbar />
        <ScrollArea className="min-h-0 flex-1">
          <div className="p-4 pb-[calc(var(--tabbar-gap)+var(--tabbar-h)+5.5rem)] md:p-8 md:pb-8">
            <ErrorBoundary resetKey={pathname}>
              <ModuleTabs />
              <Suspense fallback={<RouteFallback />}>
                {/* Pages ease in on every navigation: a short fade and a 4px rise. */}
                <div key={pathname} className="animate-in fade-in-0 slide-in-from-bottom-1 duration-300 motion-reduce:animate-none">
                  <Outlet />
                </div>
              </Suspense>
            </ErrorBoundary>
          </div>
        </ScrollArea>
        <SupportWidget />
        <MobileTabBar />
      </SidebarInset>
    </SidebarProvider>
  )
}
