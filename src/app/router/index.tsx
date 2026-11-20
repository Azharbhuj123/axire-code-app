import { lazy, Suspense } from "react"
import { createBrowserRouter, Link, RouterProvider, useRouteError } from "react-router-dom"
import AppLayout from "@/components/layouts/app-layout"
import { RouteFallback } from "@/components/shared/route-fallback"
import type { RouteHandle } from "@/components/layouts/breadcrumbs"
import { moduleGroups } from "@/app/config/modules"
import { ComingSoonPage } from "@/components/shared/coming-soon-page"
import { ProtectedRoute, PublicOnlyRoute } from "./protected-route"

const LoginPage = lazy(() => import("@/features/authentication/components/login-page"))
const DesignSystemPage = lazy(() => import("@/features/design-system/design-system-page"))
const DashboardPage = lazy(() => import("@/features/dashboard/components/dashboard-page"))

function RouteError() {
  const error = useRouteError()
  return (
    <div className="grid min-h-svh place-items-center p-4 text-center">
      <div>
        <h1 className="text-xl font-semibold">Something went wrong</h1>
        <p className="text-muted-foreground">{error instanceof Error ? error.message : "Unexpected error"}</p>
      </div>
    </div>
  )
}

function NotFound() {
  return (
    <div className="grid min-h-svh place-items-center p-4 text-center">
      <div>
        <h1 className="text-xl font-semibold">Page not found</h1>
        <Link to="/" className="underline">Go home</Link>
      </div>
    </div>
  )
}

const withSuspense = (el: React.ReactNode) => <Suspense fallback={<RouteFallback />}>{el}</Suspense>

const router = createBrowserRouter([
  {
    errorElement: <RouteError />,
    children: [
      { element: <PublicOnlyRoute />, children: [{ path: "/login", element: withSuspense(<LoginPage />) }] },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <AppLayout />,
            handle: { crumb: "Workspace" } satisfies RouteHandle,
            children: [
              { index: true, handle: { crumb: "Overview" } satisfies RouteHandle, element: withSuspense(<DashboardPage />) },
              // Every other page in the module map; placeholders until its feature module exists.
              ...moduleGroups.flatMap((g) =>
                g.pages
                  .filter((p) => p.path !== "/")
                  .map((p) => ({ path: p.path, handle: { crumb: g.label } satisfies RouteHandle, element: <ComingSoonPage title={p.title} /> })),
              ),
            ],
          },
        ],
      },
      // Visual reference for the design system; development builds only.
      ...(import.meta.env.DEV
        ? [{ element: <AppLayout />, children: [{ path: "/design-system", handle: { crumb: "Design system" } satisfies RouteHandle, element: <DesignSystemPage /> }] }]
        : []),
      { path: "*", element: <NotFound /> },
    ],
  },
])

export const AppRouter = () => <RouterProvider router={router} />
