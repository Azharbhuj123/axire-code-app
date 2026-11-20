import { Link, Outlet } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useAppDispatch } from "@/app/store/hooks"
import { signedOut } from "@/store/slices/auth-slice"
import { queryClient } from "@/app/providers/query-client"

export default function AppLayout() {
  const dispatch = useAppDispatch()
  return (
    <div className="min-h-svh">
      <header className="flex h-14 items-center justify-between border-b px-4">
        <Link to="/" className="font-semibold">Axire</Link>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            dispatch(signedOut())
            queryClient.clear()
          }}
        >
          Sign out
        </Button>
      </header>
      <main className="p-4"><Outlet /></main>
    </div>
  )
}
