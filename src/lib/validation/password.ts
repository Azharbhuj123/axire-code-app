import { z } from "zod"

export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 128

export interface PasswordRule {
  id: string
  /** Shown in the live requirements list. */
  label: string
  /** Shown as the validation error when this is the first rule not met. */
  message: string
  test: (value: string) => boolean
}

export const passwordRules: PasswordRule[] = [
  { id: "length", label: `At least ${PASSWORD_MIN} characters`, message: `Use at least ${PASSWORD_MIN} characters`, test: (v) => v.length >= PASSWORD_MIN },
  { id: "lower", label: "A lowercase letter", message: "Add a lowercase letter", test: (v) => /[a-z]/.test(v) },
  { id: "upper", label: "An uppercase letter", message: "Add an uppercase letter", test: (v) => /[A-Z]/.test(v) },
  { id: "number", label: "A number", message: "Add a number", test: (v) => /\d/.test(v) },
  { id: "symbol", label: "A symbol, like ! or @", message: "Add a symbol, like ! or @", test: (v) => /[^A-Za-z0-9\s]/.test(v) },
  { id: "space", label: "No spaces", message: "Remove the spaces", test: (v) => !/\s/.test(v) },
]

/** Strength rules for choosing a new password (sign-up, reset, change). */
export const newPasswordSchema = z
  .string()
  .min(1, "Enter a password")
  .max(PASSWORD_MAX, `Use at most ${PASSWORD_MAX} characters`)
  .superRefine((value, ctx) => {
    const failed = passwordRules.find((rule) => !rule.test(value))
    if (failed) ctx.addIssue({ code: "custom", message: failed.message })
  })

/** Choosing a password with confirmation. */
export const setPasswordSchema = z
  .object({ password: newPasswordSchema, confirmPassword: z.string().min(1, "Confirm your password") })
  .refine((v) => v.password === v.confirmPassword, { path: ["confirmPassword"], message: "Passwords don’t match" })
export type SetPasswordValues = z.infer<typeof setPasswordSchema>

/**
 * Signing in only checks presence and length. Strength rules belong to *choosing* a password:
 * enforcing them on login would lock out accounts created under older rules, and the server decides.
 */
export const loginPasswordSchema = z.string().min(1, "Enter your password").max(PASSWORD_MAX, `Use at most ${PASSWORD_MAX} characters`)
