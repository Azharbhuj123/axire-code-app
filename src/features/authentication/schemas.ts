import { z } from "zod"
import { loginPasswordSchema } from "@/lib/validation/password"

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Enter your email address").pipe(z.email("Enter a valid email address")),
  password: loginPasswordSchema,
})
export type LoginValues = z.infer<typeof loginSchema>
