import { Link } from "react-router-dom"
import { RefreshCwIcon, TriangleAlertIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface Props {
  title?: string
  /** Friendly explanation shown to everyone. */
  description?: string
  /** Raw error text. Only shown in development builds, never to end users. */
  details?: string
  onRetry?: () => void
  /** Show a "Go to dashboard" action. */
  showHome?: boolean
  /** Fill the app content area (below the topbar) and center the panel in it. */
  fill?: boolean
  className?: string
}

/** Error panel used by the route error page, the error boundary and data tables. */
export function ErrorState({
  title = "Something went wrong",
  description = "We couldn’t load this. Try again, and if it keeps happening let us know.",
  details,
  onRetry,
  showHome,
  fill,
  className,
}: Props) {
  return (
    <div role="alert" className={cn(
        "mx-auto flex max-w-md flex-col items-center px-4 py-12 text-center",
        fill && "min-h-[calc(100svh-72px-2rem)] justify-center py-0 md:min-h-[calc(100svh-72px-4rem)]",
        className,
      )}>
      <span className="grid size-12 place-items-center rounded-full bg-destructive-muted text-destructive">
        <TriangleAlertIcon className="size-6" aria-hidden />
      </span>
      <h2 className="mt-5 text-xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-2 text-[13px] text-muted-foreground">{description}</p>

      {(onRetry || showHome) && (
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {onRetry && (
            <Button onClick={onRetry}>
              <RefreshCwIcon /> Try again
            </Button>
          )}
          {showHome && (
            <Button variant="secondary" nativeButton={false} render={<Link to="/" />}>
              Go to dashboard
            </Button>
          )}
        </div>
      )}

      {import.meta.env.DEV && details && (
        <details className="mt-8 w-full rounded-lg border border-border bg-card p-3 text-left">
          <summary className="cursor-pointer text-[11px] font-semibold text-muted-foreground">Technical details (development only)</summary>
          <pre className="mt-2 max-h-40 overflow-auto text-[11px] break-words whitespace-pre-wrap text-destructive">{details}</pre>
        </details>
      )}
    </div>
  )
}
