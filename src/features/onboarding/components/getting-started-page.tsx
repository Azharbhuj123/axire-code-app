import { useSearchParams } from "react-router-dom"
import { toast } from "@/components/ui/toast"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BusinessClock } from "@/components/shared/business-clock"
import { PageHeader } from "@/components/shared/page-header"
import { useAppDispatch, useAppSelector } from "@/app/store/hooks"
import { selectUser } from "@/store/slices/auth-slice"
import {
  onboardingRestarted,
  selectIsOnboardingComplete,
  selectOnboarding,
  stepDataSaved,
  stepSelected,
  stepSubmitted,
} from "@/store/slices/onboarding-slice"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { stepDefaults } from "../defaults"
import { isoForCountry, type StepDataMap, type StepSave } from "../schemas"
import { onboardingSteps, type StepId } from "../steps"
import { ActivateStep } from "./activate-step"
import { AiReceptionistStep } from "./ai-receptionist-step"
import { AppointmentsStep } from "./appointments-step"
import { AreasStep } from "./areas-step"
import { CalendarStep } from "./calendar-step"
import { HoursStep } from "./hours-step"
import { IndustryStep } from "./industry-step"
import { OnboardingChecklist } from "./onboarding-checklist"
import { OnboardingCompletion } from "./onboarding-completion"
import { PhoneStep } from "./phone-step"
import { ProfileStep } from "./profile-step"
import { ServicesStep } from "./services-step"
import { TemplatesStep } from "./templates-step"

const TABS = ["checklist", "profile", "ai"] as const
type TabId = (typeof TABS)[number]

export default function GettingStartedPage() {
  const dispatch = useAppDispatch()
  const user = useAppSelector(selectUser)
  const state = useAppSelector(selectOnboarding)
  const isComplete = useAppSelector(selectIsOnboardingComplete)

  // The active tab lives in the URL so it survives reloads and can be linked to.
  const [params, setParams] = useSearchParams()
  const requested = params.get("tab")
  const tab: TabId = TABS.includes(requested as TabId) ? (requested as TabId) : "checklist"
  const setTab = (next: string) => setParams(next === "checklist" ? {} : { tab: next }, { replace: true })

  const [timezone, setTimezone] = useBusinessTimezone()
  const defaults = <K extends StepId>(id: K) => {
    const values = stepDefaults(id, state.data, user)
    // Before a profile is saved, the profile form starts from the timezone chosen in the header.
    return id === "profile" && !state.data.profile ? ({ ...values, timezone } as StepDataMap[K]) : values
  }

  const currentIndex = onboardingSteps.findIndex((s) => s.id === state.current)
  const goBack = currentIndex > 0 ? () => dispatch(stepSelected(onboardingSteps[currentIndex - 1].id)) : undefined

  /** Saves a step's answers and advances the checklist. */
  const submit = <K extends StepId>(id: K) => (values: StepDataMap[K]) => dispatch(stepSubmitted({ id, values } as StepSave))
  /** Saves a step's answers from a standalone tab without touching progress. */
  const saveOnly = <K extends StepId>(id: K, message: string) => (values: StepDataMap[K]) => {
    dispatch(stepDataSaved({ id, values } as StepSave))
    toast.add({ title: message })
  }

  const renderStep = (id: StepId) => {
    const common = { stepNumber: onboardingSteps.findIndex((s) => s.id === id) + 1, onBack: goBack }
    switch (id) {
      case "profile":
        return <ProfileStep key={id} {...common} eyebrow={onboardingSteps[0].eyebrow} defaultValues={defaults("profile")} onSubmit={submit("profile")} />
      case "industry":
        return <IndustryStep key={id} {...common} defaultValues={defaults("industry")} onSubmit={submit("industry")} />
      case "services":
        return <ServicesStep key={id} {...common} defaultValues={defaults("services")} onSubmit={submit("services")} />
      case "areas":
        return <AreasStep key={id} {...common} defaultValues={defaults("areas")} onSubmit={submit("areas")} />
      case "hours":
        return <HoursStep key={id} {...common} defaultValues={defaults("hours")} onSubmit={submit("hours")} />
      case "ai-receptionist":
        return <AiReceptionistStep key={id} {...common} defaultValues={defaults("ai-receptionist")} onSubmit={submit("ai-receptionist")} />
      case "phone":
        return <PhoneStep key={id} {...common} defaultCountry={isoForCountry(state.data.profile?.country)} defaultValues={defaults("phone")} onSubmit={submit("phone")} />
      case "calendar":
        return <CalendarStep key={id} {...common} defaultValues={defaults("calendar")} onSubmit={submit("calendar")} />
      case "appointments":
        return <AppointmentsStep key={id} {...common} defaultValues={defaults("appointments")} onSubmit={submit("appointments")} />
      case "templates":
        return <TemplatesStep key={id} {...common} defaultValues={defaults("templates")} onSubmit={submit("templates")} />
      case "activate":
        return <ActivateStep key={id} {...common} data={state.data} defaultValues={defaults("activate")} onSubmit={submit("activate")} />
    }
  }

  return (
    <>
      <PageHeader
        title="Getting started"
        description="Your next chapter starts here."
        actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />}
      />

      <Tabs value={tab} onValueChange={(v) => setTab(String(v))}>
        <TabsList className="mb-6">
          <TabsTrigger value="checklist">Setup checklist</TabsTrigger>
          <TabsTrigger value="profile">Business profile</TabsTrigger>
          <TabsTrigger value="ai">AI setup</TabsTrigger>
        </TabsList>

        <TabsContent value="checklist">
          {isComplete ? (
            <OnboardingCompletion onReview={() => dispatch(onboardingRestarted())} />
          ) : (
            <div className="grid items-start gap-6 lg:grid-cols-[358px_1fr]">
              <OnboardingChecklist completed={state.completed} current={state.current} onSelect={(id) => dispatch(stepSelected(id))} />
              {renderStep(state.current)}
            </div>
          )}
        </TabsContent>
        <TabsContent value="profile">
          <ProfileStep stepNumber={1} eyebrow="BUSINESS PROFILE" submitLabel="Save changes" defaultValues={defaults("profile")} onSubmit={saveOnly("profile", "Business profile saved.")} />
        </TabsContent>
        <TabsContent value="ai">
          <AiReceptionistStep stepNumber={6} submitLabel="Save changes" defaultValues={defaults("ai-receptionist")} onSubmit={saveOnly("ai-receptionist", "AI receptionist settings saved.")} />
        </TabsContent>
      </Tabs>
    </>
  )
}
