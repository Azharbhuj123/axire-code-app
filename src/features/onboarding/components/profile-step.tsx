import { useMemo } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Input } from "@/components/ui/input"
import { FormDropdown } from "@/components/forms/dropdown"
import { FormField } from "@/components/forms/form-field"
import { countryOptions, profileSchema, type ProfileValues } from "../schemas"
import { filledField } from "../field-styles"
import { StepPanel } from "./step-panel"
import type { StepFormProps } from "./step-form-props"

const FORM_ID = "profile-form"

export function ProfileStep({ stepNumber, defaultValues, onSubmit, onBack, eyebrow, submitLabel }: StepFormProps<ProfileValues>) {
  const timezones = useMemo(() => {
    const zones = Intl.supportedValuesOf("timeZone")
    // The saved zone must always be selectable, even if this runtime omits it.
    const all = zones.includes(defaultValues.timezone) ? zones : [defaultValues.timezone, ...zones]
    return all.map((z) => ({ value: z, label: z }))
  }, [defaultValues.timezone])

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileValues>({ resolver: zodResolver(profileSchema), defaultValues })

  return (
    <StepPanel
      formId={FORM_ID}
      stepNumber={stepNumber}
      eyebrow={eyebrow}
      title="Let’s get to know your business."
      description="A few details now. A lot less admin later."
      footnote="Nothing goes live until you’re ready."
      submitLabel={submitLabel}
      isSubmitting={isSubmitting}
      onBack={onBack}
    >
      <form id={FORM_ID} onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <FormField label="Business name" htmlFor="businessName" error={errors.businessName}>
            <Input id="businessName" autoComplete="organization" className={filledField} aria-invalid={!!errors.businessName} {...register("businessName")} />
          </FormField>
        </div>
        <FormField label="Your name" htmlFor="ownerName" error={errors.ownerName}>
          <Input id="ownerName" autoComplete="name" className={filledField} aria-invalid={!!errors.ownerName} {...register("ownerName")} />
        </FormField>
        <FormField label="Business email" htmlFor="businessEmail" error={errors.businessEmail}>
          <Input id="businessEmail" type="email" autoComplete="email" className={filledField} aria-invalid={!!errors.businessEmail} {...register("businessEmail")} />
        </FormField>
        <div className="sm:col-span-2">
          <FormField label="Business address" htmlFor="address" error={errors.address}>
            <Input id="address" autoComplete="street-address" className={filledField} aria-invalid={!!errors.address} {...register("address")} />
          </FormField>
        </div>
        <FormField label="Country" htmlFor="country" error={errors.country}>
          <FormDropdown control={control} name="country" id="country" options={countryOptions} className={filledField} />
        </FormField>
        <FormField label="Timezone" htmlFor="timezone" error={errors.timezone}>
          <FormDropdown control={control} name="timezone" id="timezone" options={timezones} className={filledField} />
        </FormField>
      </form>
    </StepPanel>
  )
}
