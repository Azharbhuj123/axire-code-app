import { Link } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Icon, type IconName } from "@/components/shared/icon"
import type { AttentionItem } from "../types"

const iconFor: Record<AttentionItem["kind"], IconName> = { quotations: "document", invoices: "document", calls: "phone" }

/** Figma: Owner attention. Things that need the owner, each linking to where to act on them. */
export function AttentionCard({ items, isLoading }: { items?: AttentionItem[]; isLoading?: boolean }) {
  const total = items?.reduce((sum, i) => sum + i.count, 0) ?? 0
  return (
    <Card className="gap-4 p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold">Needs your attention</h3>
        {total > 0 && (
          <Badge variant="warning" className="h-[25px] text-[10px]">
            {total} {total === 1 ? "action" : "actions"}
          </Badge>
        )}
      </div>
      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-[60px] w-full" />
          ))}
        </div>
      ) : !items || items.length === 0 ? (
        <div className="grid place-items-center py-10 text-center">
          <p className="text-sm font-semibold">You’re all caught up</p>
          <p className="mt-1 text-xs text-muted-foreground">Nothing needs your attention right now.</p>
        </div>
      ) : (
        <ul className="[&>li:has(+li>a:hover)]:after:opacity-0 [&>li:has(+li>a:focus-visible)]:after:opacity-0">
          {items.map((item) => (
            // The divider is inset and fades out around a hovered row, so the highlight never looks cut by a line.
            <li
              key={item.id}
              className="relative after:absolute after:inset-x-3 after:bottom-0 after:h-px after:bg-border after:transition-opacity last:after:hidden has-[a:hover]:after:opacity-0 has-[a:focus-visible]:after:opacity-0"
            >
              <Link
                to={item.href}
                className="group flex h-[66px] cursor-pointer items-center gap-3 rounded-lg px-3 outline-none transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Icon name={iconFor[item.kind]} />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold">{item.title}</span>
                  <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">{item.subtitle}</span>
                </span>
                <Icon name="chevron" size={14} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
