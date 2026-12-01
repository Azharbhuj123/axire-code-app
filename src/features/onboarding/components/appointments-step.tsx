import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { FormDropdown, FormSwitch } from "@/components/forms/dropdown"
import { FormField } from "@/components/forms/form-field"
import { advanceOptions, appointmentsSchema, bufferOptions, durationOptions, noticeOptions, type AppointmentsValues } from "../schemas"
import { filledField } from "../field-styles"
import { StepPanel } from "./step-panel"
import type { StepFormProps } from "./step-form-props"

const FORM_ID = "appointments-form"

export function AppointmentsStep({ stepNumber, defaultValues, onSubmit, onBack, submitLabel }: StepFormProps<AppointmentsValues>) {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AppointmentsValues>({ resolver: zodResolver(appointmentsSchema), defaultValues })

  return (
    <StepPanel
      formId={FORM_ID}
      stepNumber={stepNumber}
      title="How should appointments work?"
      description="These rules apply to every booking the AI receptionist makes."
      submitLabel={submitLabel}
      isSubmitting={isSubmitting}
      onBack={onBack}
    >
      <form id={FORM_ID} onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-6 sm:grid-cols-2">
        <FormField label="Default duration" htmlFor="duration" error={errors.duration}>
          <FormDropdown control={control} name="duration" id="duration" options={durationOptions} className={filledField} />
        </FormField>
        <FormField label="Buffer between jobs" htmlFor="buffer" error={errors.buffer}>
          <FormDropdown control={control} name="buffer" id="buffer" options={bufferOptions} className={filledField} />
        </FormField>
        <FormField label="Minimum notice" htmlFor="minNoticeHours" error={errors.minNoticeHours}>
          <FormDropdown control={control} name="minNoticeHours" id="minNoticeHours" options={noticeOptions} className={filledField} />
        </FormField>
        <FormField label="Book up to" htmlFor="maxAdvanceDays" error={errors.maxAdvanceDays}>
          <FormDropdown control={control} name="maxAdvanceDays" id="maxAdvanceDays" options={advanceOptions} className={filledField} />
        </FormField>
        <div className="flex items-center justify-between gap-4 rounded-lg bg-muted px-4 py-3 sm:col-span-2">
          <label htmlFor="requireApproval" className="cursor-pointer">
            <span className="block text-xs font-semibold">Require my approval before confirming</span>
            <span className="block text-[11px] text-muted-foreground">Customers get a request; you confirm the time.</span>
          </label>
          <FormSwitch control={control} name="requireApproval" id="requireApproval" label="Require approval" />
        </div>
      </form>
    </StepPanel>
  )
}
