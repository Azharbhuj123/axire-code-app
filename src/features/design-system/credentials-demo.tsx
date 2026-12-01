import { useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { FormField } from "@/components/forms/form-field"
import { PasswordInput, PasswordRequirements } from "@/components/forms/password-input"
import { PhoneInput } from "@/components/forms/phone-input"
import { isValidPhone } from "@/lib/validation/phone"
import { setPasswordSchema, type SetPasswordValues } from "@/lib/validation/password"

/** Reference usage of the phone and password inputs. Development only. */
export function CredentialsDemo() {
  const [phone, setPhone] = useState("")
  const [phoneTouched, setPhoneTouched] = useState(false)
  const [saved, setSaved] = useState(false)
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SetPasswordValues>({ resolver: zodResolver(setPasswordSchema), defaultValues: { password: "", confirmPassword: "" } })
  const password = useWatch({ control, name: "password" })
  const phoneError = phoneTouched && phone !== "" && !isValidPhone(phone) ? "Enter a valid phone number for the selected country" : undefined

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="gap-4 p-5">
        <FormField label="Phone number" htmlFor="demo-phone" error={phoneError ? { type: "validate", message: phoneError } : undefined}>
          <PhoneInput id="demo-phone" value={phone} onChange={setPhone} onBlur={() => setPhoneTouched(true)} invalid={!!phoneError} placeholder="512 555 0142" />
        </FormField>
        <p className="text-[11px] text-muted-foreground">
          Stored value: <code data-testid="phone-value">{phone || "—"}</code>
        </p>
      </Card>
      <Card className="gap-4 p-5">
        <form
          noValidate
          className="space-y-4"
          onSubmit={handleSubmit(() => setSaved(true))}
        >
          <FormField label="New password" htmlFor="demo-password" error={errors.password}>
            <PasswordInput id="demo-password" autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} />
          </FormField>
          <PasswordRequirements value={password} />
          <FormField label="Confirm password" htmlFor="demo-confirm" error={errors.confirmPassword}>
            <PasswordInput id="demo-confirm" autoComplete="new-password" aria-invalid={!!errors.confirmPassword} {...register("confirmPassword")} />
          </FormField>
          <Button type="submit">Set password</Button>
          {saved && <p role="status" className="text-xs text-success">Password accepted.</p>}
        </form>
      </Card>
    </div>
  )
}
