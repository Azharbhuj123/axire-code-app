import { PageHeader } from "./page-header"
import { EmptyState } from "./empty-state"

export function ComingSoonPage({ title }: { title: string }) {
  return (
    <>
      <PageHeader title={title} />
      <EmptyState title="Not built yet" description={`${title} will appear here once its module is implemented.`} />
    </>
  )
}
