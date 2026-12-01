import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Input } from "@/components/ui/input"
import { FormDropdown } from "@/components/forms/dropdown"
import { FormField } from "@/components/forms/form-field"
import { calendarProviderOptions, calendarSchema, type CalendarValues } from "../schemas"
import { filledField } from "../field-styles"
import { StepPanel } from "./step-panel"
import type { StepFormProps } from "./step-form-props"

const FORM_ID = "calendar-form"

export function CalendarStep({ stepNumber, defaultValues, onSubmit, onBack, submitLabel }: StepFormProps<CalendarValues>) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CalendarValues>({ resolver: zodResolver(calendarSchema), defaultValues })
  const provider = useWatch({ control, name: "provider" })

  return (
    <StepPanel
      formId={FORM_ID}
      stepNumber={stepNumber}
      title="Connect your calendar"
      description="Appointments are booked into your real availability, so double-bookings never happen."
      footnote="You’ll authorize access with your calendar provider before anything syncs."
      submitLabel={submitLabel}
      isSubmitting={isSubmitting}
      onBack={onBack}
    >
      <form id={FORM_ID} onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-6 sm:grid-cols-2">
        <FormField label="Calendar provider" htmlFor="provider" error={errors.provider}>
          <FormDropdown control={control} name="provider" id="provider" options={calendarProviderOptions} className={filledField} />
        </FormField>
        {provider !== "none" && (
          <FormField label="Calendar email" htmlFor="calendarEmail" error={errors.calendarEmail}>
            <Input id="calendarEmail" type="email" autoComplete="email" className={filledField} aria-invalid={!!errors.calendarEmail} {...register("calendarEmail")} />
          </FormField>
        )}
      </form>
    </StepPanel>
  )
}
