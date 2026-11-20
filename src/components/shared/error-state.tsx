import { Button } from "@/components/ui/button"
import { EmptyState } from "./empty-state"

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <EmptyState
      title="Something went wrong"
      description={message ?? "Failed to load data."}
      action={onRetry && <Button variant="outline" size="sm" onClick={onRetry}>Try again</Button>}
    />
  )
}
