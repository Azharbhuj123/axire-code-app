import { lazy, Suspense } from "react"
import { createBrowserRouter, Link, RouterProvider, useRouteError } from "react-router-dom"
import AppLayout from "@/components/layouts/app-layout"
import { RouteFallback } from "@/components/shared/route-fallback"
import type { RouteHandle } from "@/components/layouts/breadcrumbs"
import { ProtectedRoute, PublicOnlyRoute } from "./protected-route"

const LoginPage = lazy(() => import("@/features/authentication/components/login-page"))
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
            handle: { crumb: "Home" } satisfies RouteHandle,
            children: [{ index: true, handle: { crumb: "Dashboard" } satisfies RouteHandle, element: <DashboardPage /> }],
          },
        ],
      },
      { path: "*", element: <NotFound /> },
    ],
  },
])

export const AppRouter = () => <RouterProvider router={router} />
