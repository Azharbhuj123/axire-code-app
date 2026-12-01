import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useLocation, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/forms/password-input"
import { Label } from "@/components/ui/label"
import { Icon, type IconName } from "@/components/shared/icon"
import { Wordmark } from "@/components/shared/wordmark"
import { ThemeSwitcher } from "@/components/shared/theme-switcher"
import { useAppDispatch } from "@/app/store/hooks"
import { signedIn } from "@/store/slices/auth-slice"
import { ApiError } from "@/services/api/client"
import { DEV_CREDENTIALS } from "../api/dev-login"
import { loginSchema, type LoginValues } from "../schemas"
import { useLogin } from "../api/login"

const DEMO = import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE === "true"

export default function LoginPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from ?? "/"
  const login = useLogin()
  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: DEMO ? DEV_CREDENTIALS : undefined })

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
        setError("root", { message: e.message || "We couldn’t reach the server. Check your connection and try again." })
      },
    })

  const highlights: { icon: IconName; title: string; text: string }[] = [
    { icon: "spark", title: "An AI receptionist that never misses a call", text: "Every call answered, qualified and booked — day, night and weekends." },
    { icon: "workflow", title: "From first ring to final review", text: "Leads, quotes, contracts, invoices and jobs in one connected record." },
    { icon: "chart", title: "Know what moves your business", text: "Revenue, conversion and AI performance, always up to date." },
  ]

  return (
    <div className="grid min-h-svh lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <aside aria-label="About Axirecode" className="relative hidden flex-col justify-between overflow-hidden bg-inverse p-10 text-inverse-foreground xl:p-12 lg:flex">
        <div aria-hidden className="pointer-events-none absolute -top-32 -right-32 size-[420px] rounded-full bg-primary/20 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-40 -left-24 size-[380px] rounded-full bg-primary/10 blur-3xl" />
        <p className="relative text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">Axirecode · Business OS</p>
        <div className="relative">
          <h2 className="max-w-md text-[44px] leading-[1.1] font-semibold tracking-tight">Less admin.<br />More business.</h2>
          <p className="mt-5 max-w-sm text-sm leading-6 text-inverse-foreground/75">Run your home service company with an AI front desk and a workspace that keeps every job moving.</p>
          <ul className="mt-10 space-y-6">
            {highlights.map((h) => (
              <li key={h.title} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10"><Icon name={h.icon} size={20} className="text-primary" /></span>
                <span><span className="block text-[13px] font-semibold">{h.title}</span><span className="mt-1 block text-xs leading-5 text-inverse-foreground/70">{h.text}</span></span>
              </li>
            ))}
          </ul>
        </div>
        <dl className="relative grid grid-cols-3 gap-6 border-t border-white/15 pt-6">
          {[["24/7", "Calls answered"], ["9 steps", "Quote to sent"], ["1 place", "For every job"]].map(([v, k]) => (
            <div key={k}><dd className="text-2xl leading-7 font-semibold">{v}</dd><dt className="mt-1 text-[11px] text-inverse-foreground/65">{k}</dt></div>
          ))}
        </dl>
      </aside>

      <main className="relative grid min-w-0 place-items-center p-4 pt-[max(1rem,env(safe-area-inset-top))] sm:p-6">
        <ThemeSwitcher compact className="absolute top-4 right-4" />
        <div className="glass w-full max-w-[520px] rounded-[22px] p-7 sm:p-10">
          <Wordmark className="text-[30px]" />
          <h1 className="mt-8 text-[30px] leading-9 font-[650] tracking-[-0.02em]">Welcome back</h1>
          <p className="mt-2 text-sm text-muted-foreground">Sign in to run today’s calls, jobs and payments.</p>

          {DEMO && (
            <div className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-border bg-muted px-4 py-3 text-xs leading-5 text-muted-foreground">
              <p><span className="font-semibold text-foreground">Demo account</span><br />{DEV_CREDENTIALS.email} / {DEV_CREDENTIALS.password}</p>
              <Button type="button" variant="secondary" size="sm" onClick={() => { setValue("email", DEV_CREDENTIALS.email, { shouldValidate: true }); setValue("password", DEV_CREDENTIALS.password, { shouldValidate: true }) }}>Fill demo details</Button>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5" noValidate>
            <div className="space-y-2">
              <Label htmlFor="email" className="text-[11px] font-semibold">Email</Label>
              <Input id="email" type="email" autoComplete="email" placeholder="you@company.com" className="h-11 text-sm" aria-invalid={!!errors.email} {...register("email")} />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-[11px] font-semibold">Password</Label>
                <a href="mailto:support@axirecode.com?subject=Password%20reset" className="cursor-pointer rounded text-[11px] font-medium text-success underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">Forgot password?</a>
              </div>
              <PasswordInput id="password" autoComplete="current-password" aria-invalid={!!errors.password} {...register("password")} />
              {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
            </div>
            {errors.root && <p role="alert" className="rounded-lg bg-destructive-muted px-3 py-2.5 text-xs text-destructive">{errors.root.message}</p>}
            <Button type="submit" className="h-11 w-full text-[13px]" disabled={login.isPending}>
              {login.isPending ? "Signing in…" : "Sign in"}
            </Button>
          </form>

          <p className="mt-8 text-center text-[11px] leading-5 text-muted-foreground">
            Need help signing in? <a href="mailto:support@axirecode.com" className="font-medium text-foreground underline-offset-2 hover:underline">Contact support</a>
            <br />By signing in you agree to your workspace’s terms.
          </p>
        </div>
      </main>
    </div>
  )
}
