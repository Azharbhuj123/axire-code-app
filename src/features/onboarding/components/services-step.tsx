import { useFieldArray, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FormField } from "@/components/forms/form-field"
import { Icon } from "@/components/shared/icon"
import { servicesSchema, type ServicesValues } from "../schemas"
import { filledField } from "../field-styles"
import { StepPanel } from "./step-panel"
import type { StepFormProps } from "./step-form-props"

const FORM_ID = "services-form"

export function ServicesStep({ stepNumber, defaultValues, onSubmit, onBack, submitLabel }: StepFormProps<ServicesValues>) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ServicesValues>({ resolver: zodResolver(servicesSchema), defaultValues })
  const { fields, append, remove } = useFieldArray({ control, name: "services" })

  return (
    <StepPanel
      formId={FORM_ID}
      stepNumber={stepNumber}
      title="What do you offer?"
      description="List the services customers can book. Prices are starting points; you approve every quote."
      submitLabel={submitLabel}
      isSubmitting={isSubmitting}
      onBack={onBack}
    >
      <form id={FORM_ID} onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {fields.map((field, i) => (
          <div key={field.id} className="grid grid-cols-[1fr_9rem_auto] items-start gap-3">
            <FormField label={i === 0 ? "Service" : `Service ${i + 1}`} htmlFor={`service-${i}`} error={errors.services?.[i]?.name}>
              <Input id={`service-${i}`} placeholder="e.g. Roof inspection" className={filledField} aria-invalid={!!errors.services?.[i]?.name} {...register(`services.${i}.name`)} />
            </FormField>
            <FormField label="Starting price ($)" htmlFor={`price-${i}`} error={errors.services?.[i]?.startingPrice}>
              <Input id={`price-${i}`} inputMode="decimal" placeholder="Optional" className={filledField} aria-invalid={!!errors.services?.[i]?.startingPrice} {...register(`services.${i}.startingPrice`)} />
            </FormField>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Remove service ${i + 1}`}
              className="mt-[26px] bg-transparent"
              disabled={fields.length === 1}
              onClick={() => remove(i)}
            >
              <Icon name="close" />
            </Button>
          </div>
        ))}
        {errors.services?.root?.message && <p role="alert" className="text-xs text-destructive">{errors.services.root.message}</p>}
        {errors.services?.message && <p role="alert" className="text-xs text-destructive">{errors.services.message}</p>}
        <Button type="button" variant="secondary" size="sm" onClick={() => append({ name: "", startingPrice: "" })} disabled={fields.length >= 30}>
          <Icon name="plus" size={14} /> Add service
        </Button>
      </form>
    </StepPanel>
  )
}
