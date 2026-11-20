import { useAppSelector } from "@/app/store/hooks"
import { selectUser } from "@/store/slices/auth-slice"

export default function DashboardPage() {
  const user = useAppSelector(selectUser)
  return (
    <div>
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      {user && <p className="text-muted-foreground">Signed in as {user.email}</p>}
    </div>
  )
}
