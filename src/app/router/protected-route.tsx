import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useAppSelector } from "@/app/store/hooks"
import { selectIsAuthenticated } from "@/store/slices/auth-slice"

export function ProtectedRoute() {
  const authed = useAppSelector(selectIsAuthenticated)
  const location = useLocation()
  if (!authed) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}

export function PublicOnlyRoute() {
  const authed = useAppSelector(selectIsAuthenticated)
  return authed ? <Navigate to="/" replace /> : <Outlet />
}
