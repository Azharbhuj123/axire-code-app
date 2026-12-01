import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Checkbox } from "@/components/ui/checkbox"
import { Controller } from "react-hook-form"
import { activateSchema, type ActivateValues, type StepDataMap } from "../schemas"
import { StepPanel } from "./step-panel"
import type { StepFormProps } from "./step-form-props"

const FORM_ID = "activate-form"

/** One-line facts for the review list, derived from what the owner entered. */
function summarize(data: Partial<StepDataMap>): { label: string; value: string }[] {
  const openDays = data.hours?.days.filter((d) => d.open).length
  return [
    { label: "Business", value: data.profile?.businessName ?? "Not set" },
    { label: "Industry", value: data.industry ? (data.industry.industry === "Other" ? data.industry.otherIndustry : data.industry.industry) : "Not set" },
    { label: "Services", value: data.services ? `${data.services.services.length} listed` : "Not set" },
    { label: "Service areas", value: data.areas ? `${data.areas.areas.length} within ${data.areas.radius} miles` : "Not set" },
    { label: "Open", value: openDays === undefined ? "Not set" : `${openDays} days a week` },
    { label: "AI voice", value: data["ai-receptionist"]?.voice.split(" · ")[0] ?? "Not set" },
    { label: "Business number", value: data.phone?.businessNumber ?? "Not set" },
    { label: "Calendar", value: data.calendar ? (data.calendar.provider === "none" ? "Connect later" : data.calendar.calendarEmail) : "Not set" },
  ]
}

interface Props extends StepFormProps<ActivateValues> {
  data: Partial<StepDataMap>
}

export function ActivateStep({ stepNumber, defaultValues, onSubmit, onBack, data }: Props) {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ActivateValues>({ resolver: zodResolver(activateSchema), defaultValues })

  return (
    <StepPanel
      formId={FORM_ID}
      stepNumber={stepNumber}
      title="Review and activate"
      description="Check your setup. You can change any of this later from Getting started."
      submitLabel="Finish setup"
      isSubmitting={isSubmitting}
      onBack={onBack}
    >
      <form id={FORM_ID} onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <dl className="divide-y divide-border rounded-lg bg-muted">
          {summarize(data).map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-4 px-4 py-3 text-xs">
              <dt className="text-muted-foreground">{row.label}</dt>
              <dd className="font-semibold">{row.value}</dd>
            </div>
          ))}
        </dl>
        <div>
          <label className="flex cursor-pointer items-start gap-3 text-xs">
            <Controller
              control={control}
              name="tested"
              render={({ field }) => <Checkbox checked={field.value} onCheckedChange={field.onChange} aria-invalid={!!errors.tested} className="mt-0.5 cursor-pointer" />}
            />
            <span>I’ve tested the AI receptionist and I’m ready to activate it. I remain responsible for pricing and approvals.</span>
          </label>
          {errors.tested?.message && (
            <p role="alert" className="mt-2 text-xs text-destructive">
              {errors.tested.message}
            </p>
          )}
        </div>
      </form>
    </StepPanel>
  )
}
