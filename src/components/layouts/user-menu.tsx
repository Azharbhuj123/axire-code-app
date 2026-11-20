import { ChevronsUpDownIcon, LogOutIcon } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { useAppDispatch, useAppSelector } from "@/app/store/hooks"
import { selectUser, signedOut } from "@/store/slices/auth-slice"
import { queryClient } from "@/app/providers/query-client"

export function UserMenu() {
  const user = useAppSelector(selectUser)
  const dispatch = useAppDispatch()
  const name = user?.name ?? "Account"
  const initials = name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger render={<SidebarMenuButton size="lg" />}>
            <Avatar className="size-8"><AvatarFallback>{initials}</AvatarFallback></Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">{name}</span>
              {user && <span className="truncate text-xs text-muted-foreground">{user.email}</span>}
            </div>
            <ChevronsUpDownIcon className="ml-auto size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="min-w-56">
            <DropdownMenuLabel>{user?.email ?? name}</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => {
                dispatch(signedOut())
                queryClient.clear()
              }}
            >
              <LogOutIcon /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
