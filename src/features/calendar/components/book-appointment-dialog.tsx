import { useEffect } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { Dropdown } from "@/components/forms/dropdown"
import { FormField } from "@/components/forms/form-field"
import { Icon } from "@/components/shared/icon"
import { filledField } from "@/features/onboarding/field-styles"
import { cn } from "@/lib/utils"
import { DatePicker } from "./date-picker"
import { TimePicker } from "./time-picker"
import { useCreateAppointment, useTeam, useUpdateAppointment } from "../api/get-calendar"
import { fmtMedium, tzAbbreviation } from "../dates"
import { kindLabels, type Appointment, type AppointmentKind } from "../types"

const kinds: AppointmentKind[] = ["visit", "phone", "virtual"]
const schema = z
  .object({
    customerName: z.string().trim().min(2, "Enter the customer’s name"),
    title: z.string().trim().min(2, "Enter what the appointment is for"),
    kind: z.enum(["visit", "phone", "virtual", "internal"]),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"),
    start: z.string().min(1),
    end: z.string().min(1),
    address: z.string().trim(),
    ownerId: z.string().min(1, "Choose who will take it"),
  })
  .refine((v) => Number(v.end) > Number(v.start), { path: ["end"], message: "End time must be after the start" })
  .refine((v) => v.kind !== "visit" || v.address.length >= 3, { path: ["address"], message: "Enter the service address" })
type Values = z.infer<typeof schema>

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  timezone: string
  /** Prefill for a new booking. */
  defaults?: { date: string; startMinutes?: number }
  /** When set the dialog reschedules this appointment instead of creating one. */
  appointment?: Appointment
}

export function BookAppointmentDialog({ open, onOpenChange, timezone, defaults, appointment }: Props) {
  const create = useCreateAppointment()
  const update = useUpdateAppointment()
  const { data: team } = useTeam()
  const pending = create.isPending || update.isPending

  const initial = (): Values => ({
    customerName: appointment?.customerName ?? "",
    title: appointment?.title ?? "",
    kind: appointment?.kind ?? "visit",
    date: appointment?.date ?? defaults?.date ?? "",
    start: String(appointment?.startMinutes ?? defaults?.startMinutes ?? 600),
    end: String(appointment?.endMinutes ?? (defaults?.startMinutes ?? 600) + 90),
    address: appointment?.address ?? "",
    ownerId: appointment?.ownerId ?? "",
  })

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    getValues,
    setValue,
    formState: { errors, isSubmitted },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: initial() })

  // Start fresh each time the dialog opens.
  useEffect(() => {
    if (open) reset(initial())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, appointment?.id, defaults?.date, defaults?.startMinutes])

  const kind = useWatch({ control, name: "kind" })
  const owners = (team ?? []).map((t) => ({ value: t.id, label: `${t.name} · ${t.status}` }))

  const submit = handleSubmit((v) => {
    const input = { customerName: v.customerName, title: v.title, kind: v.kind, date: v.date, startMinutes: Number(v.start), endMinutes: Number(v.end), address: v.kind === "visit" ? v.address : "", ownerId: v.ownerId }
    const done = (message: string) => {
      toast.add({ title: message })
      onOpenChange(false)
    }
    const fail = (e: Error) => setError("root", { message: e.message })
    if (appointment) update.mutate({ id: appointment.id, patch: input }, { onSuccess: () => done("Appointment rescheduled."), onError: fail })
    else create.mutate(input, { onSuccess: () => done(`Booked ${v.customerName} for ${fmtMedium(v.date)}.`), onError: fail })
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="max-h-[92svh] gap-0 overflow-y-auto rounded-2xl p-8 sm:max-w-[640px]">
        <form onSubmit={submit} noValidate>
          <div className="flex items-start justify-between gap-4">
            <div>
              <DialogTitle className="text-2xl leading-8 font-semibold tracking-tight">{appointment ? "Reschedule appointment" : "Book appointment"}</DialogTitle>
              <DialogDescription className="mt-1 text-xs text-muted-foreground">Guided booking · Sample values</DialogDescription>
            </div>
            <button type="button" aria-label="Close" onClick={() => onOpenChange(false)} className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
              <Icon name="close" size={20} />
            </button>
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            <FormField label="Customer" htmlFor="appt-customer" error={errors.customerName}>
              <Input id="appt-customer" autoComplete="off" className={filledField} aria-invalid={!!errors.customerName} {...register("customerName")} />
            </FormField>
            <FormField label="Service" htmlFor="appt-title" error={errors.title}>
              <Input id="appt-title" placeholder="e.g. Roof inspection" className={filledField} aria-invalid={!!errors.title} {...register("title")} />
            </FormField>

            <div className="sm:col-span-2">
              <Controller
                control={control}
                name="kind"
                render={({ field }) => (
                  <div role="radiogroup" aria-label="Appointment type" className="grid grid-cols-3 gap-3">
                    {kinds.map((k) => (
                      <button
                        key={k}
                        type="button"
                        role="radio"
                        aria-checked={field.value === k}
                        onClick={() => field.onChange(k)}
                        className={cn(
                          "h-12 cursor-pointer rounded-lg text-xs font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          field.value === k ? "bg-primary text-primary-foreground" : "bg-muted hover:bg-muted/70",
                        )}
                      >
                        {kindLabels[k]}
                      </button>
                    ))}
                  </div>
                )}
              />
            </div>

            <FormField label="Date" htmlFor="appt-date" error={errors.date}>
              <Controller control={control} name="date" render={({ field }) => <DatePicker id="appt-date" value={field.value} onChange={field.onChange} onBlur={field.onBlur} invalid={!!errors.date} />} />
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label={`Start · ${tzAbbreviation(timezone)}`} htmlFor="appt-start" error={errors.start}>
                <Controller
                  control={control}
                  name="start"
                  render={({ field }) => (
                    <TimePicker
                      id="appt-start"
                      value={field.value}
                      onBlur={field.onBlur}
                      onChange={(v) => {
                        // Moving the start keeps the appointment's length.
                        const length = Math.max(30, Number(getValues("end")) - Number(field.value))
                        field.onChange(v)
                        setValue("end", String(Math.min(23 * 60 + 59, Number(v) + length)), { shouldValidate: isSubmitted })
                      }}
                    />
                  )}
                />
              </FormField>
              <FormField label="End" htmlFor="appt-end" error={errors.end}>
                <Controller control={control} name="end" render={({ field }) => <TimePicker id="appt-end" value={field.value} onChange={field.onChange} onBlur={field.onBlur} invalid={!!errors.end} />} />
              </FormField>
            </div>

            {kind === "visit" && (
              <div className="sm:col-span-2">
                <FormField label="Service address" htmlFor="appt-address" error={errors.address}>
                  <Input id="appt-address" className={filledField} aria-invalid={!!errors.address} {...register("address")} />
                </FormField>
              </div>
            )}
            <div className="sm:col-span-2">
              <FormField label="Assigned owner" htmlFor="appt-owner" error={errors.ownerId}>
                <Controller control={control} name="ownerId" render={({ field }) => <Dropdown id="appt-owner" value={field.value} onChange={field.onChange} options={owners} placeholder="Choose an owner" invalid={!!errors.ownerId} className={filledField} />} />
              </FormField>
            </div>
          </div>

          <p className="mt-6 text-[11px] font-medium text-success">✓ Customer confirmation prepared · ✓ Owner notification prepared</p>
          <p className="mt-2 text-[11px] text-muted-foreground">Local demo booking only. No calendar event or message is sent.</p>
          {errors.root && (
            <p role="alert" className="mt-4 text-xs text-destructive">
              {errors.root.message}
            </p>
          )}

          <div className="mt-8 flex justify-end gap-4">
            <Button type="button" variant="secondary" className="w-[150px]" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="w-[170px]" disabled={pending}>
              {pending ? "Saving…" : appointment ? "Save new time" : "Save demo booking"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
