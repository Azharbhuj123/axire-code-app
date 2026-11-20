import { Suspense } from "react"
import { Outlet } from "react-router-dom"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { ErrorBoundary } from "@/components/shared/error-boundary"
import { RouteFallback } from "@/components/shared/route-fallback"
import { AppSidebar } from "./app-sidebar"
import { ModuleTabs } from "./module-tabs"
import { Topbar } from "./topbar"

export default function AppLayout() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <Topbar />
        <main className="flex-1 p-4 md:p-8">
          <ErrorBoundary>
            <ModuleTabs />
            <Suspense fallback={<RouteFallback />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
