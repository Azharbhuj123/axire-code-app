import { cn } from "@/lib/utils"

interface Props {
  /** Number of bars. Ignored when `heights` is given. */
  count?: number
  /** Bar heights as fractions of `maxHeight` (0–1). Defaults to a stable pseudo-random pattern. */
  heights?: number[]
  barWidth?: number
  gap?: number
  maxHeight: number
  /** Animate the bars (speaking). When false they rest at a low, flat height. */
  active?: boolean
  /** Every nth bar is the white accent. 0 disables accents. */
  accentEvery?: number
  className?: string
}

const pattern = (count: number) =>
  Array.from({ length: count }, (_, i) => {
    const x = Math.sin(i * 12.9898 + 4.1414) * 43758.5453
    return 0.12 + 0.88 * (x - Math.floor(x))
  })

/**
 * Decorative voice waveform. While `active` each bar breathes at its own speed and phase so the
 * row reads as live speech; motion stops for users who prefer reduced motion (see .voice-bar in index.css).
 */
export function VoiceWaveform({ count = 45, heights, barWidth = 4, gap = 4, maxHeight, active = true, accentEvery = 5, className }: Props) {
  const bars = heights ?? pattern(count)
  return (
    <div aria-hidden className={cn("flex items-center", className)} style={{ gap, height: maxHeight }}>
      {bars.map((h, i) => {
        const accent = accentEvery > 0 && i % accentEvery === 0
        return (
          <span
            key={i}
            style={{
              width: barWidth,
              height: Math.max(4, h * maxHeight),
              borderRadius: Math.min(4, barWidth / 1.5),
              ...(active
                ? { animationDuration: `${820 + ((i * 137) % 700)}ms`, animationDelay: `-${(i * 211) % 1200}ms` }
                : { transform: "scaleY(0.22)" }),
            }}
            className={cn("transition-transform duration-300", active && "voice-bar", accent ? "border border-border bg-white" : "bg-primary")}
          />
        )
      })}
    </div>
  )
}
