import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Icon } from "@/components/shared/icon"
import { useAppDispatch } from "@/app/store/hooks"
import { signedOut } from "@/store/slices/auth-slice"
import { queryClient } from "@/app/providers/query-client"

interface Props { name?: string; role?: string; email?: string }

export function UserMenu({ name = "Account", role, email }: Props) {
  const dispatch = useAppDispatch()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex h-10 items-center gap-3 rounded-lg px-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className="hidden sm:block">
          <span className="block text-xs leading-4 font-semibold">{name}</span>
          {role && <span className="block text-[10px] leading-4 text-muted-foreground capitalize">{role}</span>}
        </span>
        <Icon name="chevron" size={14} className="rotate-90" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-56">
        <DropdownMenuLabel>{email ?? name}</DropdownMenuLabel>
        <DropdownMenuItem
          onClick={() => {
            dispatch(signedOut())
            queryClient.clear()
          }}
        >
          <Icon name="logout" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
