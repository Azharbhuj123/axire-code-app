import { useFieldArray, useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { FormDropdown, FormSwitch } from "@/components/forms/dropdown"
import { hoursSchema, timeOptions, type HoursValues } from "../schemas"
import { filledField } from "../field-styles"
import { StepPanel } from "./step-panel"
import type { StepFormProps } from "./step-form-props"

const FORM_ID = "hours-form"

export function HoursStep({ stepNumber, defaultValues, onSubmit, onBack, submitLabel }: StepFormProps<HoursValues>) {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<HoursValues>({ resolver: zodResolver(hoursSchema), defaultValues })
  const { fields } = useFieldArray({ control, name: "days" })
  const days = useWatch({ control, name: "days" })

  return (
    <StepPanel
      formId={FORM_ID}
      stepNumber={stepNumber}
      title="When are you open?"
      description="Outside these hours the AI receptionist books the next available slot and flags urgent calls."
      submitLabel={submitLabel}
      isSubmitting={isSubmitting}
      onBack={onBack}
    >
      <form id={FORM_ID} onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3">
        {fields.map((field, i) => {
          const open = days?.[i]?.open ?? field.open
          const toError = errors.days?.[i]?.to?.message
          return (
            <div key={field.id} className="grid grid-cols-[7.5rem_auto_1fr_1fr] items-center gap-x-3 gap-y-1">
              <label htmlFor={`open-${i}`} className="cursor-pointer text-xs font-semibold">
                {field.day}
              </label>
              <FormSwitch control={control} name={`days.${i}.open`} id={`open-${i}`} label={`${field.day} open`} />
              {open ? (
                <>
                  <FormDropdown control={control} name={`days.${i}.from`} id={`from-${i}`} options={timeOptions} className={filledField} />
                  <FormDropdown control={control} name={`days.${i}.to`} id={`to-${i}`} options={timeOptions} className={filledField} invalid={!!toError} />
                </>
              ) : (
                <p className="col-span-2 text-xs text-muted-foreground">Closed</p>
              )}
              {toError && (
                <p role="alert" className="col-start-3 col-span-2 text-xs text-destructive">
                  {toError}
                </p>
              )}
            </div>
          )
        })}
        {errors.days?.message && (
          <p role="alert" className="text-xs text-destructive">
            {errors.days.message}
          </p>
        )}
        {errors.days?.root?.message && (
          <p role="alert" className="text-xs text-destructive">
            {errors.days.root.message}
          </p>
        )}
      </form>
    </StepPanel>
  )
}
