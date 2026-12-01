import { useFieldArray, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormDropdown } from "@/components/forms/dropdown"
import { FormField } from "@/components/forms/form-field"
import { Icon } from "@/components/shared/icon"
import { areasSchema, radiusOptions, type AreasValues } from "../schemas"
import { filledField } from "../field-styles"
import { StepPanel } from "./step-panel"
import type { StepFormProps } from "./step-form-props"

const FORM_ID = "areas-form"

export function AreasStep({ stepNumber, defaultValues, onSubmit, onBack, submitLabel }: StepFormProps<AreasValues>) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AreasValues>({ resolver: zodResolver(areasSchema), defaultValues })
  const { fields, append, remove } = useFieldArray({ control, name: "areas" })

  return (
    <StepPanel
      formId={FORM_ID}
      stepNumber={stepNumber}
      title="Where do you work?"
      description="The AI receptionist only books jobs inside these areas."
      submitLabel={submitLabel}
      isSubmitting={isSubmitting}
      onBack={onBack}
    >
      <form id={FORM_ID} onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <div className="max-w-sm">
          <FormField label="Service radius" htmlFor="radius" error={errors.radius}>
            <FormDropdown control={control} name="radius" id="radius" options={radiusOptions} className={filledField} />
          </FormField>
        </div>
        <div className="space-y-4">
          {fields.map((field, i) => (
            <div key={field.id} className="grid grid-cols-[1fr_auto] items-start gap-3">
              <FormField label={i === 0 ? "Cities or ZIP / postal codes" : `Area ${i + 1}`} htmlFor={`area-${i}`} error={errors.areas?.[i]?.value}>
                <Input id={`area-${i}`} placeholder="e.g. Austin or 78704" className={filledField} aria-invalid={!!errors.areas?.[i]?.value} {...register(`areas.${i}.value`)} />
              </FormField>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remove area ${i + 1}`}
                className="mt-[26px] bg-transparent"
                disabled={fields.length === 1}
                onClick={() => remove(i)}
              >
                <Icon name="close" />
              </Button>
            </div>
          ))}
          {errors.areas?.message && <p role="alert" className="text-xs text-destructive">{errors.areas.message}</p>}
          <Button type="button" variant="secondary" size="sm" onClick={() => append({ value: "" })} disabled={fields.length >= 40}>
            <Icon name="plus" size={14} /> Add area
          </Button>
        </div>
      </form>
    </StepPanel>
  )
}
