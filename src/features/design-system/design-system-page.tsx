import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardTitle, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Icon, type IconName } from "@/components/shared/icon"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { RecordRow } from "@/components/shared/record-row"
import { StatCard } from "@/components/shared/stat-card"
import { toast } from "@/components/ui/toast"
import { CredentialsDemo } from "./credentials-demo"
import { LifecycleFlow } from "@/components/shared/lifecycle-flow"
import { customerLifecycle } from "@/app/config/lifecycle"
import { LeadSourcesChart } from "@/features/dashboard/components/lead-sources-chart"
import { RevenueChart } from "@/features/dashboard/components/revenue-chart"

const colors = [
  ["Lime", "#A9CE02", "bg-primary"],
  ["Ink", "#000000", "bg-foreground"],
  ["White", "#FFFFFF", "bg-card border"],
  ["BG", "#F4F5F1", "bg-background border"],
  ["Muted", "#666666", "bg-muted-foreground"],
  ["Border", "#E8EAE3", "bg-border"],
] as const

const icons: IconName[] = [
  "dashboard", "phone", "users", "calendar", "document", "wallet", "job", "workflow", "star", "chart", "settings", "search",
  "bell", "plus", "arrow", "chevron", "check", "close", "filter", "play", "mail", "clock", "logout", "grid", "spark", "link",
]

// Sample data for visual review only; this page is not shipped in production builds.
const revenue = [1.4, 2.1, 1.6, 2.75, 2.05, 3.1, 2.6, 3.55, 3.2, 3.95, 3.25, 4.5, 3.9, 5].map((k, i) => ({
  label: `Nov ${i * 1.5 + 1 | 0}`,
  value: k * 1000,
}))

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{title}</h2>
      {children}
    </section>
  )
}

export default function DesignSystemPage() {
  const [confirmOpen, setConfirmOpen] = useState(false)
  return (
    <div className="mx-auto max-w-6xl space-y-10 p-8">
      <header>
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Axirecode / Product foundations</p>
        <h1 className="mt-2 text-4xl font-semibold">Built for clarity. Ready for action.</h1>
      </header>

      <Section title="Color">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {colors.map(([name, hex, cls]) => (
            <div key={name}>
              <div className={`h-[130px] rounded-xl border-border ${cls}`} />
              <p className="mt-3 text-xs font-semibold uppercase">{name}</p>
              <p className="text-[13px] text-muted-foreground">{hex}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-wrap gap-4">
          <Button>Primary action</Button>
          <Button disabled>Primary action</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
        </div>
      </Section>

      <Section title="Fields & toggles">
        <div className="grid gap-4 md:grid-cols-4">
          <Input placeholder="Select or enter a value" />
          <Input placeholder="Select or enter a value" aria-invalid />
          <Input placeholder="Select or enter a value" disabled />
        </div>
        <div className="flex gap-4">
          <Switch />
          <Switch defaultChecked />
        </div>
      </Section>

      <Section title="Phone & password inputs">
        <CredentialsDemo />
      </Section>

      <Section title="Badges">
        <div className="flex flex-wrap gap-3">
          <Badge variant="success">Success</Badge>
          <Badge variant="warning">Warning</Badge>
          <Badge variant="destructive">Error</Badge>
          <Badge variant="neutral">Neutral</Badge>
        </div>
      </Section>

      <Section title="Icons">
        <div className="flex flex-wrap gap-6">
          {icons.map((n) => (
            <span key={n} title={n}>
              <Icon name={n} size={24} />
            </span>
          ))}
        </div>
      </Section>

      <Section title="Patterns">
        <div className="grid gap-4 md:grid-cols-[320px_1fr]">
          <StatCard label="Incoming calls" value="48" detail="46 AI answered · 2 escalated" />
          <div className="flex items-center">
            <Tabs defaultValue="overview" className="w-full">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="history">History</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </div>
        <RecordRow cells={["Sarah Miller", "Roof inspection", "$12,800", "High priority", "Alex Morgan", "Today · 9:42 AM"]} />
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Card title</CardTitle>
              <CardDescription>Support text with a clear next step</CardDescription>
            </CardHeader>
          </Card>
          <Card className="gap-3 p-5">
            <Skeleton className="h-3.5 w-1/3" />
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-full" />
          </Card>
          <EmptyState title="You’re all caught up" description="New activity will appear here." />
        </div>
        <div className="flex flex-wrap gap-4">
          <Button variant="secondary" onClick={() => toast.add({ title: "Your changes have been saved." })}>Show toast</Button>
          <Button variant="secondary" onClick={() => setConfirmOpen(true)}>Confirm dialog</Button>
        </div>
        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          title="Confirm this action?"
          description="Explain the consequence clearly and keep a visible way to cancel."
          onConfirm={() => setConfirmOpen(false)}
        />
      </Section>

      <Section title="Customer lifecycle · owner control at the right moments">
        <LifecycleFlow stages={customerLifecycle} />
      </Section>

      <Section title="Charts (sample data)">
        <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
          <RevenueChart subtitle="Collected revenue · November 2026" total="$48,250" change="+18.6%" points={revenue} />
          <LeadSourcesChart
            sources={[
              { name: "Google Ads", leads: 38 },
              { name: "Website", leads: 25 },
              { name: "Referrals", leads: 18 },
              { name: "Returning customers", leads: 9 },
            ]}
          />
        </div>
      </Section>
    </div>
  )
}
