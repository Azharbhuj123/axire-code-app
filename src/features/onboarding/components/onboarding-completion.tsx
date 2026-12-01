import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { env } from "@/app/config/env"
import { TOTAL_STEPS } from "../steps"

/** Figma: Onboarding completion. Inverted surface with a lime eyebrow. */
export function OnboardingCompletion({ onReview }: { onReview: () => void }) {
  const navigate = useNavigate()
  return (
    <section className="flex min-h-[560px] flex-col justify-between rounded-xl bg-inverse p-6 text-inverse-foreground md:p-10">
      <div>
        <p className="text-xs font-semibold tracking-wide text-primary">YOUR NEXT CHAPTER</p>
        <h2 className="mt-14 text-[40px] leading-[1.1] font-semibold tracking-tight md:text-[58px]">
          Less admin.
          <br />
          More business.
        </h2>
        <p className="mt-10 text-lg">
          Your Axirecode workspace is ready.
          <br />
          Explore the full journey from first ring to final review.
        </p>
        <div className="mt-14 flex flex-wrap gap-4">
          <Button className="w-[150px]" onClick={() => navigate("/")}>
            Open dashboard
          </Button>
          <Button variant="secondary" className="w-[150px]" onClick={() => navigate("/ai-receptionist")}>
            Test the AI agent
          </Button>
          <Button variant="ghost" className="bg-transparent text-inverse-foreground hover:bg-white/10" onClick={onReview}>
            Review setup
          </Button>
        </div>
      </div>
      <div className="mt-16 text-[13px]">
        <p>{TOTAL_STEPS} setup steps reviewed{env.demoMode ? " · Demo configuration complete" : ""}</p>
        {env.demoMode && <p>Telephony, calendar, email, signatures and payments remain disconnected.</p>}
      </div>
    </section>
  )
}
