import { useState } from "react"
import { AsYouType, parsePhoneNumberFromString } from "libphonenumber-js/min"
import { Input } from "@/components/ui/input"
import { Dropdown } from "@/components/forms/dropdown"
import { countryDialOptions, type CountryCode } from "@/lib/validation/phone"
import { cn } from "@/lib/utils"

interface Props {
  id?: string
  /** E.164 value (e.g. +15125550142) or "" when empty. */
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  defaultCountry?: CountryCode
  invalid?: boolean
  disabled?: boolean
  placeholder?: string
  className?: string
}

const options = countryDialOptions.map(({ value, label }) => ({ value, label }))
const byCode = new Map(countryDialOptions.map((c) => [c.value, c]))

/**
 * Phone number field with a country-code dropdown. The number is formatted as you type for the
 * chosen country, and the value reported upward is always E.164 so it validates and stores cleanly.
 */
export function PhoneInput({ id, value, onChange, onBlur, defaultCountry = "US", invalid, disabled, placeholder = "(555) 000-0000", className }: Props) {
  // Seeded once from the incoming value; after that the user's typing is the source of truth.
  const [country, setCountry] = useState<CountryCode>(() => (value && parsePhoneNumberFromString(value)?.country) || defaultCountry)
  const [text, setText] = useState(() => {
    const parsed = value ? parsePhoneNumberFromString(value) : undefined
    return parsed ? parsed.formatNational() : ""
  })

  const emit = (raw: string, forCountry: CountryCode) => {
    const digits = raw.replace(/\D/g, "")
    if (!digits) return onChange("")
    const parsed = parsePhoneNumberFromString(raw, forCountry)
    // Unparseable input is still reported (as +code + digits) so validation can explain what is wrong.
    onChange(parsed?.number ?? `+${byCode.get(forCountry)?.dialCode.slice(1) ?? ""}${digits}`)
  }

  const onText = (raw: string) => {
    const formatted = new AsYouType(country).input(raw.replace(/[^\d+\s().-]/g, ""))
    setText(formatted)
    emit(formatted, country)
  }

  const onCountry = (next: string) => {
    const code = next as CountryCode
    setCountry(code)
    setText(new AsYouType(code).input(text.replace(/\D/g, "")))
    emit(text, code)
  }

  return (
    <div className={cn("flex gap-2", className)}>
      <Dropdown
        id={id ? `${id}-country` : undefined}
        value={country}
        onChange={onCountry}
        options={options}
        disabled={disabled}
        invalid={invalid}
        className="w-[5.5rem] shrink-0 gap-1 border-transparent bg-muted px-2.5 text-xs data-[size=default]:h-[42px]"
        contentClassName="w-80"
        renderOption={(o) => {
          const c = byCode.get(o.value as CountryCode)
          return (
            <span className="flex w-full min-w-0 items-center gap-2.5">
              <span aria-hidden className="text-base leading-none">{c?.flag}</span>
              <span className="truncate">{c?.name}</span>
              <span className="ml-auto pl-2 text-xs text-muted-foreground tabular-nums">{c?.dialCode}</span>
            </span>
          )
        }}
        renderValue={(o) => {
          const c = byCode.get(o.value as CountryCode)
          return (
            <span className="flex items-center gap-1.5 whitespace-nowrap">
              <span aria-hidden>{c?.flag}</span>
              <span>{c?.dialCode}</span>
              <span className="sr-only">{c?.name}</span>
            </span>
          )
        }}
      />
      <Input
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        value={text}
        onChange={(e) => onText(e.target.value)}
        onBlur={onBlur}
        disabled={disabled}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        className="h-[42px] min-w-0 flex-1 border-transparent bg-muted px-3 text-xs"
      />
    </div>
  )
}
