import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller } from "react-hook-form"
import { PhoneInput } from "@/components/forms/phone-input"
import { FormDropdown } from "@/components/forms/dropdown"
import { FormField } from "@/components/forms/form-field"
import { callHandlingOptions, phoneSchema, type PhoneValues } from "../schemas"
import type { CountryCode } from "@/lib/validation/phone"
import { filledField } from "../field-styles"
import { StepPanel } from "./step-panel"
import type { StepFormProps } from "./step-form-props"

const FORM_ID = "phone-form"

export function PhoneStep({ stepNumber, defaultValues, onSubmit, onBack, submitLabel, defaultCountry }: StepFormProps<PhoneValues> & { defaultCountry?: CountryCode }) {
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PhoneValues>({ resolver: zodResolver(phoneSchema), defaultValues })

  return (
    <StepPanel
      formId={FORM_ID}
      stepNumber={stepNumber}
      title="Connect your business number"
      description="Customers keep calling the number they already know. Nothing is connected until you authorize it."
      footnote="We only save the numbers here. Carrier setup is a separate, explicit step."
      submitLabel={submitLabel}
      isSubmitting={isSubmitting}
      onBack={onBack}
    >
      <form id={FORM_ID} onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-6 sm:grid-cols-2">
        <FormField label="Business phone number" htmlFor="businessNumber" error={errors.businessNumber}>
          <Controller
            control={control}
            name="businessNumber"
            render={({ field, fieldState }) => (
              <PhoneInput id="businessNumber" value={field.value} onChange={field.onChange} onBlur={field.onBlur} defaultCountry={defaultCountry} invalid={!!fieldState.error} placeholder="512 555 0142" />
            )}
          />
        </FormField>
        <FormField label="Forward urgent calls to (optional)" htmlFor="forwardingNumber" error={errors.forwardingNumber}>
          <Controller
            control={control}
            name="forwardingNumber"
            render={({ field, fieldState }) => (
              <PhoneInput id="forwardingNumber" value={field.value} onChange={field.onChange} onBlur={field.onBlur} defaultCountry={defaultCountry} invalid={!!fieldState.error} placeholder="Your mobile number" />
            )}
          />
        </FormField>
        <div className="sm:col-span-2">
          <FormField label="Call handling" htmlFor="callHandling" error={errors.callHandling}>
            <FormDropdown control={control} name="callHandling" id="callHandling" options={callHandlingOptions} className={filledField} />
          </FormField>
        </div>
      </form>
    </StepPanel>
  )
}
