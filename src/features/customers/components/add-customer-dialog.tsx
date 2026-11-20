import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { FormField } from "@/components/forms/form-field"
import { PhoneInput } from "@/components/forms/phone-input"
import { Icon } from "@/components/shared/icon"
import { filledField } from "@/features/onboarding/field-styles"
import { isValidPhone } from "@/lib/validation/phone"
import { useCreateCustomer } from "../api/get-customers"

const schema = z.object({
  name: z.string().trim().min(2, "Enter the customer’s name"),
  email: z.email("Enter a valid email address"),
  phone: z.string().refine(isValidPhone, "Enter a valid phone number"),
  address: z.string().trim().min(3, "Enter the service address"),
  city: z.string().trim().min(2, "Enter the city"),
  service: z.string().trim().min(2, "Enter the service they need"),
})
type Values = z.infer<typeof schema>

export function AddCustomerDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const create = useCreateCustomer()
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: "", email: "", phone: "", address: "", city: "", service: "" } })

  const submit = handleSubmit((v) =>
    create.mutate(v, {
      onSuccess: () => {
        toast.add({ title: `${v.name} added to your customers.` })
        reset()
        onOpenChange(false)
      },
      onError: (e) => setError("root", { message: e.message }),
    }),
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="max-h-[90svh] gap-0 overflow-y-auto rounded-2xl p-8 sm:max-w-[560px]">
        <form onSubmit={submit} noValidate>
          <div className="flex items-start justify-between gap-4">
            <div>
              <DialogTitle className="text-2xl leading-8 font-semibold tracking-tight">Add customer</DialogTitle>
              <DialogDescription className="mt-1 text-xs text-muted-foreground">Save their contact details and first service address.</DialogDescription>
            </div>
            <button type="button" aria-label="Close" onClick={() => onOpenChange(false)} className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
              <Icon name="close" size={20} />
            </button>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <FormField label="Name" htmlFor="cust-name" error={errors.name}>
                <Input id="cust-name" autoComplete="off" className={filledField} aria-invalid={!!errors.name} {...register("name")} />
              </FormField>
            </div>
            <FormField label="Email" htmlFor="cust-email" error={errors.email}>
              <Input id="cust-email" type="email" className={filledField} aria-invalid={!!errors.email} {...register("email")} />
            </FormField>
            <FormField label="Phone" htmlFor="cust-phone" error={errors.phone}>
              <Controller control={control} name="phone" render={({ field, fieldState }) => <PhoneInput id="cust-phone" value={field.value} onChange={field.onChange} onBlur={field.onBlur} invalid={!!fieldState.error} />} />
            </FormField>
            <FormField label="Service address" htmlFor="cust-address" error={errors.address}>
              <Input id="cust-address" className={filledField} aria-invalid={!!errors.address} {...register("address")} />
            </FormField>
            <FormField label="City, state" htmlFor="cust-city" error={errors.city}>
              <Input id="cust-city" placeholder="Austin, TX" className={filledField} aria-invalid={!!errors.city} {...register("city")} />
            </FormField>
            <div className="sm:col-span-2">
              <FormField label="Service" htmlFor="cust-service" error={errors.service}>
                <Input id="cust-service" placeholder="e.g. Roof replacement" className={filledField} aria-invalid={!!errors.service} {...register("service")} />
              </FormField>
            </div>
          </div>
          {errors.root && <p role="alert" className="mt-4 text-xs text-destructive">{errors.root.message}</p>}
          <div className="mt-10 flex justify-end gap-4">
            <Button type="button" variant="secondary" className="w-[150px]" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="w-[150px]" disabled={create.isPending}>
              {create.isPending ? "Adding…" : "Add customer"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
