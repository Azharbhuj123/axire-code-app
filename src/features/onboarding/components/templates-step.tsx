import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { FormDropdown, FormSwitch } from "@/components/forms/dropdown"
import { FormField } from "@/components/forms/form-field"
import { paymentTermsOptions, templatesSchema, validityOptions, type TemplatesValues } from "../schemas"
import { filledField } from "../field-styles"
import { StepPanel } from "./step-panel"
import type { StepFormProps } from "./step-form-props"

const FORM_ID = "templates-form"

export function TemplatesStep({ stepNumber, defaultValues, onSubmit, onBack, submitLabel }: StepFormProps<TemplatesValues>) {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TemplatesValues>({ resolver: zodResolver(templatesSchema), defaultValues })

  return (
    <StepPanel
      formId={FORM_ID}
      stepNumber={stepNumber}
      title="Quotation & contract defaults"
      description="Every quotation and contract starts from these terms. You can change them per job."
      footnote="Prices, terms and completion always need your approval."
      submitLabel={submitLabel}
      isSubmitting={isSubmitting}
      onBack={onBack}
    >
      <form id={FORM_ID} onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-6 sm:grid-cols-2">
        <FormField label="Quotes stay valid for" htmlFor="quoteValidityDays" error={errors.quoteValidityDays}>
          <FormDropdown control={control} name="quoteValidityDays" id="quoteValidityDays" options={validityOptions} className={filledField} />
        </FormField>
        <FormField label="Deposit before work begins (%)" htmlFor="depositPercent" error={errors.depositPercent}>
          <Input id="depositPercent" inputMode="numeric" className={filledField} aria-invalid={!!errors.depositPercent} {...register("depositPercent")} />
        </FormField>
        <div className="sm:col-span-2">
          <FormField label="Payment terms" htmlFor="paymentTerms" error={errors.paymentTerms}>
            <FormDropdown control={control} name="paymentTerms" id="paymentTerms" options={paymentTermsOptions} className={filledField} />
          </FormField>
        </div>
        <div className="sm:col-span-2">
          <FormField label="Quotation footer (optional)" htmlFor="quoteFooter" error={errors.quoteFooter}>
            <Textarea id="quoteFooter" rows={3} placeholder="Licensing, warranty or insurance details" className="min-h-20 border-transparent bg-muted text-xs" aria-invalid={!!errors.quoteFooter} {...register("quoteFooter")} />
          </FormField>
        </div>
        <div className="flex items-center justify-between gap-4 rounded-lg bg-muted px-4 py-3 sm:col-span-2">
          <label htmlFor="requireSignature" className="cursor-pointer">
            <span className="block text-xs font-semibold">Require a signature on contracts</span>
            <span className="block text-[11px] text-muted-foreground">Work is scheduled only after the contract is signed.</span>
          </label>
          <FormSwitch control={control} name="requireSignature" id="requireSignature" label="Require signature" />
        </div>
      </form>
    </StepPanel>
  )
}
