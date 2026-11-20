import { StatCard } from "@/components/shared/stat-card"
import { BusinessClock } from "@/components/shared/business-clock"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { formatDuration } from "@/utils/format"
import { useAiOverview } from "../api/get-overview"
import { AgentControlCard } from "./agent-control-card"
import { AiTabs } from "./ai-tabs"
import { ConfigTiles } from "./config-tiles"
import { ConversationPreview } from "./conversation-preview"

export default function AiReceptionistPage() {
  const [timezone, setTimezone] = useBusinessTimezone()
  const { data, isLoading, error, refetch } = useAiOverview()
  const m = data?.metrics

  return (
    <>
      <PageHeader title="AI Receptionist" description="Every call. A great first impression." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <AiTabs />

      {error ? (
        <ErrorState
          title="We couldn’t load the AI receptionist"
          description="Your agent keeps answering calls. Check your connection and try again."
          details={error.message}
          onRetry={() => void refetch()}
        />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard isLoading={isLoading} label="Calls handled today" icon="phone" value={m?.callsHandledToday} detail={m && `${m.answerRatePercent}% AI answer rate`} />
            <StatCard
              isLoading={isLoading}
              label="Average duration"
              icon="clock"
              value={m && formatDuration(m.averageDurationSeconds)}
              detail={m && (m.durationDeltaSeconds === 0 ? "Same as last week" : `${m.durationDeltaSeconds < 0 ? "↓" : "↑"} ${Math.abs(m.durationDeltaSeconds)} sec vs. last week`)}
            />
            <StatCard isLoading={isLoading} label="Call-to-lead conversion" icon="users" value={m && `${m.callToLeadPercent}%`} detail={m && `${m.qualifiedConversations} qualified conversations`} />
            <StatCard
              isLoading={isLoading}
              label="Missed / escalated"
              icon="check"
              value={m && `${m.missed} / ${m.escalated}`}
              detail={m && (m.escalated === 0 ? "No escalations today" : m.escalationsDelivered === m.escalated ? (m.escalated === 2 ? "Both escalations delivered" : "All escalations delivered") : `${m.escalationsDelivered} of ${m.escalated} escalations delivered`)}
            />
          </div>

          <div className="grid items-stretch gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
            <div className="space-y-6">
              <AgentControlCard />
              <ConfigTiles />
            </div>
            <ConversationPreview call={data?.recentCall} isLoading={isLoading} />
          </div>
        </div>
      )}
    </>
  )
}
