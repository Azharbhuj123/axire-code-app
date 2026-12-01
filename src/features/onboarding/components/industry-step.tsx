import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Input } from "@/components/ui/input"
import { FormDropdown } from "@/components/forms/dropdown"
import { FormField } from "@/components/forms/form-field"
import { industryOptions, industrySchema, teamSizeOptions, type IndustryValues } from "../schemas"
import { filledField } from "../field-styles"
import { StepPanel } from "./step-panel"
import type { StepFormProps } from "./step-form-props"

const FORM_ID = "industry-form"

export function IndustryStep({ stepNumber, defaultValues, onSubmit, onBack, submitLabel }: StepFormProps<IndustryValues>) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<IndustryValues>({ resolver: zodResolver(industrySchema), defaultValues })
  const industry = useWatch({ control, name: "industry" })

  return (
    <StepPanel
      formId={FORM_ID}
      stepNumber={stepNumber}
      title="What kind of work do you do?"
      description="We tune the AI receptionist’s questions and quotes to your trade."
      submitLabel={submitLabel}
      isSubmitting={isSubmitting}
      onBack={onBack}
    >
      <form id={FORM_ID} onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-6 sm:grid-cols-2">
        <FormField label="Industry" htmlFor="industry" error={errors.industry}>
          <FormDropdown control={control} name="industry" id="industry" options={industryOptions} placeholder="Select your industry" className={filledField} />
        </FormField>
        <FormField label="Team size" htmlFor="teamSize" error={errors.teamSize}>
          <FormDropdown control={control} name="teamSize" id="teamSize" options={teamSizeOptions} placeholder="Select your team size" className={filledField} />
        </FormField>
        {industry === "Other" && (
          <div className="sm:col-span-2">
            <FormField label="Describe your industry" htmlFor="otherIndustry" error={errors.otherIndustry}>
              <Input id="otherIndustry" className={filledField} aria-invalid={!!errors.otherIndustry} {...register("otherIndustry")} />
            </FormField>
          </div>
        )}
      </form>
    </StepPanel>
  )
}
