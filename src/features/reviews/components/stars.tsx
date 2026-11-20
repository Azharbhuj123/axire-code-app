import { StarIcon } from "lucide-react"
import { cn } from "@/lib/utils"

/** Five stars, filled (lime) up to the rating. The rating is also announced as text. */
export function Stars({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <StarIcon key={n} aria-hidden size={size} strokeWidth={1.5} className={cn(n <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40")} />
      ))}
    </span>
  )
}
