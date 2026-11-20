import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { Dropdown } from "@/components/forms/dropdown"
import { FormField } from "@/components/forms/form-field"
import { PhoneInput } from "@/components/forms/phone-input"
import { Icon } from "@/components/shared/icon"
import { filledField } from "@/features/onboarding/field-styles"
import { isValidPhone } from "@/lib/validation/phone"
import { leadSources } from "../types"
import { useCreateLead } from "../api/get-leads"

const schema = z.object({
  name: z.string().trim().min(2, "Enter the lead’s name"),
  email: z.email("Enter a valid email address"),
  phone: z.string().refine(isValidPhone, "Enter a valid phone number"),
  service: z.string().trim().min(2, "Enter the service they need"),
  estimatedValue: z.string().trim().regex(/^(\d+(\.\d{1,2})?)?$/, "Enter an amount like 4500 or 4500.50"),
  source: z.string().min(1, "Choose where the lead came from"),
})
type Values = z.infer<typeof schema>

export function AddLeadDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const create = useCreateLead()
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: "", email: "", phone: "", service: "", estimatedValue: "", source: "Website" } })

  const submit = handleSubmit((v) =>
    create.mutate(
      { ...v, estimatedValue: Number(v.estimatedValue || 0) },
      {
        onSuccess: () => {
          toast.add({ title: `${v.name} added to New lead.` })
          reset()
          onOpenChange(false)
        },
        onError: (e) => setError("root", { message: e.message }),
      },
    ),
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="max-h-[90svh] gap-0 overflow-y-auto rounded-2xl p-8 sm:max-w-[560px]">
        <form onSubmit={submit} noValidate>
          <div className="flex items-start justify-between gap-4">
            <div>
              <DialogTitle className="text-2xl leading-8 font-semibold tracking-tight">Add lead</DialogTitle>
              <DialogDescription className="mt-1 text-xs text-muted-foreground">New leads start in the first stage of your pipeline.</DialogDescription>
            </div>
            <button type="button" aria-label="Close" onClick={() => onOpenChange(false)} className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
              <Icon name="close" size={20} />
            </button>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <FormField label="Name" htmlFor="lead-name" error={errors.name}>
                <Input id="lead-name" autoComplete="off" className={filledField} aria-invalid={!!errors.name} {...register("name")} />
              </FormField>
            </div>
            <FormField label="Email" htmlFor="lead-email" error={errors.email}>
              <Input id="lead-email" type="email" className={filledField} aria-invalid={!!errors.email} {...register("email")} />
            </FormField>
            <FormField label="Phone" htmlFor="lead-phone" error={errors.phone}>
              <Controller control={control} name="phone" render={({ field, fieldState }) => <PhoneInput id="lead-phone" value={field.value} onChange={field.onChange} onBlur={field.onBlur} invalid={!!fieldState.error} />} />
            </FormField>
            <FormField label="Service" htmlFor="lead-service" error={errors.service}>
              <Input id="lead-service" placeholder="e.g. Roof inspection" className={filledField} aria-invalid={!!errors.service} {...register("service")} />
            </FormField>
            <FormField label="Estimated value ($)" htmlFor="lead-value" error={errors.estimatedValue}>
              <Input id="lead-value" inputMode="decimal" placeholder="Optional" className={filledField} aria-invalid={!!errors.estimatedValue} {...register("estimatedValue")} />
            </FormField>
            <div className="sm:col-span-2">
              <FormField label="Source" htmlFor="lead-source" error={errors.source}>
                <Controller control={control} name="source" render={({ field }) => <Dropdown id="lead-source" value={field.value} onChange={field.onChange} options={leadSources.map((s) => ({ value: s, label: s }))} className={filledField} />} />
              </FormField>
            </div>
          </div>
          {errors.root && <p role="alert" className="mt-4 text-xs text-destructive">{errors.root.message}</p>}
          <div className="mt-10 flex justify-end gap-4">
            <Button type="button" variant="secondary" className="w-[150px]" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="w-[150px]" disabled={create.isPending}>
              {create.isPending ? "Adding…" : "Add lead"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
