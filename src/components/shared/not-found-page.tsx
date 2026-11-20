import { Link, useLocation, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/shared/icon"
import { cn } from "@/lib/utils"

/** 404. Full-screen outside the app shell, inline inside it. */
export function NotFoundPage({ fullScreen = false }: { fullScreen?: boolean }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  return (
    <div className={cn("grid place-items-center px-4", fullScreen ? "min-h-svh bg-background" : "min-h-[calc(100svh-72px-2rem)] md:min-h-[calc(100svh-72px-4rem)]")}>
      <div className="flex max-w-md flex-col items-center text-center">
        <p aria-hidden className="text-[96px] leading-none font-semibold tracking-tight">
          4<span className="inline-block rounded-2xl bg-primary px-3 text-primary-foreground">0</span>4
        </p>
        <h1 className="mt-8 text-[28px] leading-9 font-semibold tracking-tight">Page not found</h1>
        <p className="mt-2 text-[13px] text-muted-foreground">
          We couldn’t find <span className="font-medium break-all text-foreground">{pathname}</span>. It may have moved, or the link might be mistyped.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button nativeButton={false} render={<Link to="/" />}>Go to dashboard</Button>
          <Button variant="secondary" onClick={() => navigate(-1)}>
            <Icon name="arrow" className="rotate-180" /> Go back
          </Button>
        </div>
      </div>
    </div>
  )
}
