import { cn } from "@/lib/utils"

/** Text wordmark: "Axi" and "code" in the foreground colour, "re" in brand lime. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span aria-label="Axirecode" role="img" className={cn("text-[22px] leading-none font-[650] tracking-[-0.03em] text-foreground select-none", className)}>
      Axi<span className="text-ring">re</span>code
    </span>
  )
}
