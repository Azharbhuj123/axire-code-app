import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Input } from "@/components/ui/input"
import { FormDropdown } from "@/components/forms/dropdown"
import { FormField } from "@/components/forms/form-field"
import { aiReceptionistSchema, voiceOptions, type AiReceptionistValues } from "../schemas"
import { filledField } from "../field-styles"
import { StepPanel } from "./step-panel"
import type { StepFormProps } from "./step-form-props"

const FORM_ID = "ai-receptionist-form"
const aiField = `${filledField} h-[46px] text-[13px] data-[size=default]:h-[46px]`

export function AiReceptionistStep({ stepNumber, defaultValues, onSubmit, onBack, submitLabel }: StepFormProps<AiReceptionistValues>) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AiReceptionistValues>({ resolver: zodResolver(aiReceptionistSchema), defaultValues })

  // A previously saved voice that is no longer offered must still show up in the list.
  const voices = voiceOptions.some((v) => v.value === defaultValues.voice) ? voiceOptions : [{ value: defaultValues.voice, label: defaultValues.voice }, ...voiceOptions]

  return (
    <StepPanel
      formId={FORM_ID}
      stepNumber={stepNumber}
      title="Configure your AI receptionist"
      description="A few decisions now. A lot less admin later."
      submitLabel={submitLabel}
      isSubmitting={isSubmitting}
      onBack={onBack}
    >
      <form id={FORM_ID} onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <FormField label="Agent & voice" htmlFor="voice" error={errors.voice}>
          <FormDropdown control={control} name="voice" id="voice" options={voices} className={aiField} />
        </FormField>
        <FormField label="Greeting" htmlFor="greeting" error={errors.greeting}>
          <Input id="greeting" className={aiField} aria-invalid={!!errors.greeting} {...register("greeting")} />
        </FormField>
        <FormField label="Emergency routing" htmlFor="emergencyRouting" error={errors.emergencyRouting}>
          <Input id="emergencyRouting" className={aiField} aria-invalid={!!errors.emergencyRouting} {...register("emergencyRouting")} />
        </FormField>
        <p className="rounded-[10px] bg-accent px-4 py-5 text-xs text-success">Test before activation. The owner remains responsible for pricing and approvals.</p>
      </form>
    </StepPanel>
  )
}
