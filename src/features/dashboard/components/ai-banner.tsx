import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/shared/icon"
import { Skeleton } from "@/components/ui/skeleton"
import { VoiceWaveform } from "@/components/shared/voice-waveform"
import type { DashboardSummary } from "../types"

// Decorative voice waveform from the design: bar heights in px; every fifth bar is the white accent.
const BARS = [9.6, 45.9, 17.6, 30.9, 15.8, 10.2, 17.3, 23, 35.6, 23.9, 46.5, 15.1, 41.7, 12.2, 23.2, 10.5, 17.9, 21.5, 30.9, 37, 29.8, 43.6, 19.3, 34.7, 10.2, 13.6, 11.3, 27.4, 22.5, 38.2, 35.1, 34.1, 37.9, 21.1, 25.6, 10.7, 15.9, 10.8, 36.2, 20.5, 43.6, 30.6, 35.7, 30.3, 19.9]

/** Figma: Go / AI Receptionist. Inverted banner with the day's AI results. */
export function AiBanner({ summary, isLoading }: { summary?: DashboardSummary["aiSummary"]; isLoading?: boolean }) {
  return (
    <section className="flex min-h-[88px] flex-wrap items-center gap-x-5 gap-y-4 rounded-xl bg-inverse px-6 py-5 text-inverse-foreground">
      <Icon name="spark" size={26} className="text-primary" />
      <div className="min-w-0 flex-1 basis-64">
        <h2 className="text-lg font-semibold">Your AI is on it.</h2>
        {isLoading || !summary ? (
          <Skeleton className="mt-2 h-3 w-80 max-w-full bg-white/15" />
        ) : (
          <p className="mt-1 text-xs">
            {summary.callsAnswered} calls answered. {summary.leadsQualified} leads qualified. {summary.visitsBooked} visits booked. You saved {summary.hoursSaved} hours today.
          </p>
        )}
      </div>
      <VoiceWaveform heights={BARS.map((h) => h / 46.5)} maxHeight={48} gap={3.5} className="hidden lg:flex" />
      <Button nativeButton={false} render={<Link to="/ai-receptionist" />} className="w-[150px]">
        Open AI center
      </Button>
    </section>
  )
}
