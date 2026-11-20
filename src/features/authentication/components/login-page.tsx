import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useLocation, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/forms/password-input"
import { Label } from "@/components/ui/label"
import { useAppDispatch } from "@/app/store/hooks"
import { signedIn } from "@/store/slices/auth-slice"
import { ApiError } from "@/services/api/client"
import { DEV_CREDENTIALS } from "../api/dev-login"
import { loginSchema, type LoginValues } from "../schemas"
import { useLogin } from "../api/login"

export default function LoginPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from ?? "/"
  const login = useLogin()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: import.meta.env.DEV ? DEV_CREDENTIALS : undefined })

  const onSubmit = (values: LoginValues) =>
    login.mutate(values, {
      onSuccess: (res) => {
        dispatch(signedIn(res))
        navigate(from, { replace: true })
      },
      onError: (e) => {
        if (e instanceof ApiError && e.fieldErrors) {
          for (const [k, msgs] of Object.entries(e.fieldErrors)) {
            if (k === "email" || k === "password") setError(k, { message: msgs[0] })
          }
        }
        setError("root", { message: e.message })
      },
    })

  return (
    <div className="grid min-h-svh place-items-center p-4">
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-sm space-y-4" noValidate>
        <h1 className="text-2xl font-semibold">Sign in</h1>
        {import.meta.env.DEV && (
          <p className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
            Dev demo login is prefilled: {DEV_CREDENTIALS.email} / {DEV_CREDENTIALS.password}
          </p>
        )}
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} />
          {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <PasswordInput id="password" autoComplete="current-password" aria-invalid={!!errors.password} {...register("password")} />
          {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
        </div>
        {errors.root && <p role="alert" className="text-sm text-destructive">{errors.root.message}</p>}
        <Button type="submit" className="w-full" disabled={login.isPending}>
          {login.isPending ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </div>
  )
}
