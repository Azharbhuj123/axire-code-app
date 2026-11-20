import { StatCard } from "@/components/shared/stat-card"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { BusinessClock } from "@/components/shared/business-clock"
import { PageTabs } from "@/components/layouts/page-tabs"
import { useAppSelector } from "@/app/store/hooks"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { selectUser } from "@/store/slices/auth-slice"
import { formatCurrency } from "@/utils/format"
import { useDashboardSummary } from "../api/get-dashboard"
import { AiBanner } from "./ai-banner"
import { AttentionCard } from "./attention-card"
import { PulseCard } from "./pulse-card"
import { RevenueChart } from "./revenue-chart"
import { UpNextCard } from "./up-next-card"

function greeting(timeZone: string) {
  let hour: number
  try {
    hour = Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone }).format(new Date()))
  } catch {
    hour = new Date().getHours()
  }
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"
}

const signed = (n: number) => `${n >= 0 ? "↑" : "↓"} ${Math.abs(n)}`

export default function DashboardPage() {
  const user = useAppSelector(selectUser)
  const [timezone, setTimezone] = useBusinessTimezone()
  const { data, isLoading, error, refetch } = useDashboardSummary()
  const firstName = user?.name.split(/\s+/)[0]

  const m = data?.metrics

  return (
    <>
      <PageHeader
        title={`${greeting(timezone)}${firstName ? `, ${firstName}` : ""}.`}
        description="Your business, at a glance."
        actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />}
      />
      <PageTabs
        label="Dashboard"
        tabs={[
          { label: "Today’s overview", to: "/" },
          { label: "Activity center", to: "/activity" },
        ]}
      />

      {error ? (
        <ErrorState
          title="We couldn’t load your dashboard"
          description="Your numbers are safe. Check your connection and try again."
          details={error.message}
          onRetry={() => void refetch()}
        />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              isLoading={isLoading}
              label="Incoming calls"
              icon="phone"
              value={m?.incomingCalls.total}
              detail={m && `${m.incomingCalls.aiAnswered} AI answered · ${m.incomingCalls.escalated} escalated`}
            />
            <StatCard
              isLoading={isLoading}
              label="New leads"
              icon="users"
              value={m?.newLeads.count}
              detail={m && (m.newLeads.deltaVsYesterday === 0 ? "Same as yesterday" : `${signed(m.newLeads.deltaVsYesterday)} ${m.newLeads.deltaVsYesterday > 0 ? "more" : "fewer"} than yesterday`)}
            />
            <StatCard
              isLoading={isLoading}
              label="Appointments today"
              icon="calendar"
              value={m?.appointmentsToday.total}
              detail={m && `${m.appointmentsToday.visits} visits · ${m.appointmentsToday.phone} phone · ${m.appointmentsToday.virtual} virtual`}
            />
            <StatCard
              isLoading={isLoading}
              label="Revenue this month"
              icon="wallet"
              value={m && formatCurrency(m.revenueThisMonth.amount)}
              detail={m && `${signed(m.revenueThisMonth.deltaPercent)}% vs. ${m.revenueThisMonth.comparedTo}`}
            />
          </div>

          <AiBanner summary={data?.aiSummary} isLoading={isLoading} />

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1.86fr)_minmax(0,1fr)]">
            {data ? (
              <RevenueChart
                subtitle={data.revenue.subtitle}
                total={formatCurrency(data.revenue.total)}
                change={`${data.revenue.changePercent >= 0 ? "+" : "−"}${Math.abs(data.revenue.changePercent)}%`}
                points={data.revenue.series}
              />
            ) : (
              <div className="h-[286px] animate-pulse rounded-xl border border-border bg-card" aria-hidden />
            )}
            <AttentionCard items={data?.attention} isLoading={isLoading} />
          </div>

          <div className="grid items-stretch gap-6 lg:grid-cols-2">
            <UpNextCard items={data?.upNext} isLoading={isLoading} />
            <PulseCard pulse={data?.pulse} isLoading={isLoading} />
          </div>
        </div>
      )}
    </>
  )
}
