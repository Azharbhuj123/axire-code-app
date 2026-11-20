import type { ReactNode } from "react"
import type { FieldError } from "react-hook-form"
import { Label } from "@/components/ui/label"

/** Label + control + error. Pass the control as children; spread `register(...)` on it. */
export function FormField({ label, htmlFor, error, children }: { label: string; htmlFor: string; error?: FieldError; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor} className="text-[11px] font-semibold">
        {label}
      </Label>
      {children}
      {error?.message && (
        <p id={`${htmlFor}-error`} role="alert" className="text-xs text-destructive">
          {error.message}
        </p>
      )}
    </div>
  )
}
