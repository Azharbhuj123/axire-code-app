import { useState, type ComponentProps } from "react"
import { CheckIcon, CircleIcon, EyeIcon, EyeOffIcon } from "lucide-react"
import { Input } from "@/components/ui/input"
import { passwordRules } from "@/lib/validation/password"
import { cn } from "@/lib/utils"

/** Password field with a show / hide toggle. Spread react-hook-form's `register(...)` on it. */
export function PasswordInput({ className, disabled, ...props }: Omit<ComponentProps<typeof Input>, "type">) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="relative">
      <Input {...props} disabled={disabled} type={visible ? "text" : "password"} className={cn("pr-11", className)} />
      <button
        type="button"
        disabled={disabled}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        onClick={() => setVisible((v) => !v)}
        className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
      >
        {visible ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
      </button>
    </div>
  )
}

/** Live checklist of the password rules; each line turns green as the password meets it. */
export function PasswordRequirements({ value, className }: { value: string; className?: string }) {
  return (
    <ul aria-label="Password requirements" className={cn("grid gap-1.5 text-[11px] sm:grid-cols-2", className)}>
      {passwordRules.map((rule) => {
        const met = value !== "" && rule.test(value)
        return (
          <li key={rule.id} className={cn("flex items-center gap-2", met ? "text-success" : "text-muted-foreground")}>
            {met ? <CheckIcon className="size-3.5" aria-hidden /> : <CircleIcon className="size-3.5" aria-hidden />}
            {rule.label}
            <span className="sr-only">{met ? " (met)" : " (not met)"}</span>
          </li>
        )
      })}
    </ul>
  )
}
