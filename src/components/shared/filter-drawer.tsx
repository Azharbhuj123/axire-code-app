import { useState, type ReactNode } from "react"
import { SlidersHorizontalIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

interface Props {
  /** Number of filters currently applied; shown as a badge on the trigger. */
  activeCount: number
  onClear: () => void
  children: ReactNode
  title?: string
  className?: string
}

/** Phone filter drawer: a Filters button that opens a bottom sheet. Filters apply live; "Show results" just closes it. */
export function FilterDrawer({ activeCount, onClear, children, title = "Filters", className }: Props) {
  const [open, setOpen] = useState(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="secondary" className={className} aria-label={activeCount ? `${title}, ${activeCount} applied` : title} />}>
        <SlidersHorizontalIcon aria-hidden className="size-4" />
        {title}
        {activeCount > 0 && <Badge className="ml-1 h-[18px] bg-primary px-1.5 text-[10px] text-primary-foreground">{activeCount}</Badge>}
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[85svh] rounded-t-[24px] p-0">
        <div aria-hidden className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-border" />
        <SheetHeader className="px-5 pt-1 pb-0">
          <SheetTitle className="text-base font-semibold">{title}</SheetTitle>
          <SheetDescription className="text-xs">Results update as you choose.</SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5">{children}</div>
        <div className="flex gap-3 border-t border-border px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Button variant="secondary" className="flex-1" disabled={activeCount === 0} onClick={onClear}>Clear all</Button>
          <Button className="flex-1" onClick={() => setOpen(false)}>Show results</Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
