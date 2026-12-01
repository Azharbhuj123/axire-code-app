import { useCallback, useSyncExternalStore } from "react"

export type ThemePreference = "light" | "dark" | "system"
export type ResolvedTheme = "light" | "dark"

export const THEME_STORAGE_KEY = "axirecode-theme"
/** Keep in sync with the browser/desktop chrome colour per theme (the page ground). */
const THEME_COLOR: Record<ResolvedTheme, string> = { light: "#f1f4ea", dark: "#0b0e08" }

const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export function readPreference(): ThemePreference {
  try {
    const v = localStorage.getItem(THEME_STORAGE_KEY)
    return v === "light" || v === "dark" ? v : "system"
  } catch {
    return "system"
  }
}

const systemQuery = () => window.matchMedia("(prefers-color-scheme: dark)")
export const resolveTheme = (pref: ThemePreference): ResolvedTheme => (pref === "system" ? (systemQuery().matches ? "dark" : "light") : pref)

/** Writes data-theme on <html> and the theme-color meta tag. The same logic runs inline in index.html before first paint. */
export function applyTheme(pref: ThemePreference, animate = false) {
  const resolved = resolveTheme(pref)
  const root = document.documentElement
  if (animate) {
    root.classList.add("theme-transition")
    window.setTimeout(() => root.classList.remove("theme-transition"), 260)
  }
  root.setAttribute("data-theme", resolved)
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[resolved])
  window.electronAPI?.setTheme?.(pref)
}

export function setThemePreference(pref: ThemePreference) {
  try {
    if (pref === "system") localStorage.removeItem(THEME_STORAGE_KEY)
    else localStorage.setItem(THEME_STORAGE_KEY, pref)
  } catch {
    /* storage unavailable: the choice applies for this session only */
  }
  applyTheme(pref, true)
  emit()
}

/** Follow the device when the preference is System. Call once at startup. */
export function watchSystemTheme() {
  const q = systemQuery()
  const onChange = () => {
    if (readPreference() === "system") {
      applyTheme("system", true)
      emit()
    }
  }
  q.addEventListener("change", onChange)
  return () => q.removeEventListener("change", onChange)
}

const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

export function useTheme() {
  const preference = useSyncExternalStore(subscribe, readPreference, () => "system" as ThemePreference)
  const resolved = useSyncExternalStore(subscribe, () => (document.documentElement.getAttribute("data-theme") as ResolvedTheme) ?? "light", () => "light" as ResolvedTheme)
  const setPreference = useCallback((p: ThemePreference) => setThemePreference(p), [])
  return { preference, resolved, setPreference }
}
