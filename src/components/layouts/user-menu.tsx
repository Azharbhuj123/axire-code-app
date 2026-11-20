import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Icon } from "@/components/shared/icon"
import { useAppDispatch } from "@/app/store/hooks"
import { signedOut } from "@/store/slices/auth-slice"
import { queryClient } from "@/app/providers/query-client"

interface Props {
  name?: string
  role?: string
  email?: string
}

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()

export function UserMenu({ name = "Account", role, email }: Props) {
  const dispatch = useAppDispatch()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex h-11 cursor-pointer items-center gap-3 rounded-lg py-1 pr-2 pl-1 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring data-popup-open:bg-muted">
        <Avatar className="size-9">
          <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">{initialsOf(name) || "?"}</AvatarFallback>
        </Avatar>
        <span className="hidden min-w-0 sm:block">
          <span className="block max-w-36 truncate text-xs leading-4 font-semibold">{name}</span>
          {role && <span className="block text-[10px] leading-4 text-muted-foreground capitalize">{role}</span>}
        </span>
        <Icon name="chevron" size={14} className="hidden rotate-90 sm:block" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="min-w-60 rounded-xl p-1.5">
        <DropdownMenuLabel className="px-2.5 py-2">
          <span className="block text-xs font-semibold text-foreground">{name}</span>
          {email && <span className="block truncate text-[11px] font-normal text-muted-foreground">{email}</span>}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="h-9 cursor-pointer rounded-lg px-2.5 text-xs"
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
