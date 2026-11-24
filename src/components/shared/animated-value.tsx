import { useLayoutEffect, useRef } from "react"

// "$12,450", "1,284", "18.6%", "48". Anything else (durations, "2 / 3") is shown as is.
const NUMERIC = /^(\$?)(\d[\d,]*(?:\.\d+)?)(%?)$/

/** Counts a headline number up to its value (first load) or from the previous value (on update). Non-numeric text is shown unchanged. */
export function AnimatedValue({ value, duration = 500 }: { value: string | number; duration?: number }) {
  const text = String(value)
  const ref = useRef<HTMLSpanElement>(null)
  const shown = useRef(0)

  useLayoutEffect(() => {
    const el = ref.current
    const m = NUMERIC.exec(text)
    if (!el || !m || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const [, prefix, digits, suffix] = m
    const end = Number(digits.replace(/,/g, ""))
    const decimals = digits.includes(".") ? digits.split(".")[1].length : 0
    const grouped = digits.includes(",")
    const start = shown.current
    const fmt = (n: number) => `${prefix}${n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: grouped })}${suffix}`
    if (start === end) { el.textContent = text; return }
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      const current = start + (end - start) * eased
      shown.current = current
      el.textContent = fmt(p === 1 ? end : current)
      if (p < 1) raf = requestAnimationFrame(tick)
      else shown.current = end
    }
    el.textContent = fmt(start)
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [text, duration])

  return <span ref={ref} className="tabular-nums">{text}</span>
}
