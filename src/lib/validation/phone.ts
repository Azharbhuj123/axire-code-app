import { getCountries, getCountryCallingCode, isValidPhoneNumber, type CountryCode } from "libphonenumber-js/min"

export type { CountryCode }

/** True when `value` is a real phone number for its country (E.164, e.g. +15125550142). */
export const isValidPhone = (value: string) => isValidPhoneNumber(value)

const regionNames = new Intl.DisplayNames(["en"], { type: "region" })

const flagOf = (code: string) => String.fromCodePoint(...[...code].map((c) => 127397 + c.charCodeAt(0)))

export interface CountryDialOption {
  value: CountryCode
  label: string
  name: string
  flag: string
  dialCode: string
}

/** Every country libphonenumber knows, sorted by name, with flag and calling code. */
export const countryDialOptions: CountryDialOption[] = getCountries()
  .map((code) => {
    const name = regionNames.of(code) ?? code
    const dialCode = `+${getCountryCallingCode(code)}`
    const flag = flagOf(code)
    return { value: code, name, flag, dialCode, label: `${flag} ${name} (${dialCode})` }
  })
  .sort((a, b) => a.name.localeCompare(b.name))
