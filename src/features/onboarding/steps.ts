export type StepId =
  | "profile"
  | "industry"
  | "services"
  | "areas"
  | "hours"
  | "ai-receptionist"
  | "phone"
  | "calendar"
  | "appointments"
  | "templates"
  | "activate"

export interface OnboardingStep {
  id: StepId
  title: string
  /** Pill shown above the step heading (Figma step 01). Steps without one show "STEP nn / total". */
  eyebrow?: string
}

export const onboardingSteps: OnboardingStep[] = [
  { id: "profile", title: "Create business profile", eyebrow: "BUSINESS PROFILE" },
  { id: "industry", title: "Select your industry" },
  { id: "services", title: "Add your services" },
  { id: "areas", title: "Set service areas" },
  { id: "hours", title: "Add business hours" },
  { id: "ai-receptionist", title: "Configure AI receptionist" },
  { id: "phone", title: "Connect business number" },
  { id: "calendar", title: "Connect calendar" },
  { id: "appointments", title: "Appointment settings" },
  { id: "templates", title: "Quotation & contract templates" },
  { id: "activate", title: "Activate AI receptionist" },
]

export const TOTAL_STEPS = onboardingSteps.length
