import { Link } from "react-router-dom"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/shared/icon"
import { useAppSelector } from "@/app/store/hooks"
import { selectAgentConfig } from "@/store/slices/agent-slice"
import { countLines, voices } from "../schemas"
import { useAgentContext } from "../use-agent-context"
import { bookingChannelOptions } from "../schemas"

/** Figma: Agent configuration. Six shortcuts into the full configuration screen, each with a live summary. */
export function ConfigTiles() {
  const config = useAppSelector(selectAgentConfig)
  const ctx = useAgentContext()
  const tone = voices.find((v) => v.value === config.personality.voice)?.tone ?? ""
  const firstChannel = bookingChannelOptions.find((o) => o.value === config.booking.channels[0])?.label ?? "None"

  const tiles = [
    { title: "Voice & personality", sub: `${config.personality.voice} · ${tone}` },
    { title: "Greeting script", sub: ctx.businessName ? `Personalized to ${ctx.businessName}` : "Add your business name" },
    {
      title: "Knowledge & services",
      sub: `${ctx.servicesCount === null ? "No services yet" : `${ctx.servicesCount} service${ctx.servicesCount === 1 ? "" : "s"}`} · ${countLines(config.knowledge.faqs)} FAQs`,
    },
    {
      title: "Qualification questions",
      sub: `${countLines(config.qualification.questions)} questions${ctx.industry ? ` · ${ctx.industry}` : ""}`,
    },
    { title: "Call handling & escalation", sub: `Emergency → ${ctx.ownerFirstName}` },
    { title: "Booking permissions", sub: `${firstChannel}${config.booking.channels.length > 1 ? ` +${config.booking.channels.length - 1}` : ""} · ${ctx.hoursText}` },
  ]

  return (
    <Card className="gap-0 p-6">
      <h3 className="text-[17px] font-semibold">Agent configuration</h3>
      <p className="mt-1 text-xs text-muted-foreground">You’re in control of every conversation.</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {tiles.map((t) => (
          <li key={t.title}>
            <Link
              to="/ai-receptionist/configuration"
              className="group flex h-[60px] cursor-pointer items-center justify-between gap-3 rounded-lg bg-muted px-3.5 outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="min-w-0">
                <span className="block text-xs font-semibold">{t.title}</span>
                <span className="mt-0.5 block truncate text-[10px] text-muted-foreground">{t.sub}</span>
              </span>
              <Icon name="chevron" size={14} className="shrink-0 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  )
}
