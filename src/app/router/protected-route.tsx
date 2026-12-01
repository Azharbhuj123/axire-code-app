import { useEffect, useState } from "react"
import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useAppDispatch, useAppSelector } from "@/app/store/hooks"
import { RouteFallback } from "@/components/shared/route-fallback"
import { restoreSession } from "@/services/api/session"
import { selectIsAuthenticated, signedIn } from "@/store/slices/auth-slice"

let tried = false

/** Reloading the page, or opening the app again, keeps you signed in: the refresh cookie is exchanged for a session before deciding. */
function useRestoredSession() {
  const dispatch = useAppDispatch()
  const authed = useAppSelector(selectIsAuthenticated)
  const [restoring, setRestoring] = useState(!authed && !tried)
  useEffect(() => {
    if (authed || tried) return
    tried = true
    let live = true
    void restoreSession().then((s) => {
      if (!live) return
      if (s) dispatch(signedIn({ token: s.token, user: s.user }))
      setRestoring(false)
    })
    return () => {
      live = false
    }
  }, [authed, dispatch])
  return restoring
}

export function ProtectedRoute() {
  const authed = useAppSelector(selectIsAuthenticated)
  const restoring = useRestoredSession()
  const location = useLocation()
  if (restoring) return <RouteFallback />
  if (!authed) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}

export function PublicOnlyRoute() {
  const authed = useAppSelector(selectIsAuthenticated)
  const restoring = useRestoredSession()
  if (restoring) return <RouteFallback />
  return authed ? <Navigate to="/" replace /> : <Outlet />
}
