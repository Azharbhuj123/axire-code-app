import { Icon } from "@/components/shared/icon"
import type { SessionUser } from "@/store/slices/auth-slice"

/** Renders only when the API supplies the organization; nothing is invented. */
export function WorkspaceSelector({ organization }: { organization: SessionUser["organization"] }) {
  if (!organization) return null
  const subtitle = [organization.location, organization.plan && `${organization.plan} plan`].filter(Boolean).join("   /   ")
  return (
    <div className="flex h-[60px] items-center justify-between rounded-[10px] bg-muted px-3 group-data-[collapsible=icon]:hidden">
      <div className="min-w-0">
        <p className="truncate text-xs font-semibold">{organization.name}</p>
        {subtitle && <p className="truncate text-[10px] text-muted-foreground">{subtitle}</p>}
      </div>
      <Icon name="chevron" size={14} />
    </div>
  )
}
