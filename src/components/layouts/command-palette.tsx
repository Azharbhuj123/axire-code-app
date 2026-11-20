import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Command as CommandPrimitive } from "cmdk"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Icon, type IconName } from "@/components/shared/icon"
import { moduleGroups } from "@/app/config/modules"
import { navItems } from "@/app/config/navigation"
import { useAppDispatch } from "@/app/store/hooks"
import { signedOut } from "@/store/slices/auth-slice"
import { queryClient } from "@/app/providers/query-client"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
}

interface Entry {
  id: string
  label: string
  hint: string
  icon: IconName
  keywords: string[]
  run: () => void
}

/** Prefix and whole-word matches first, then substrings, then keywords. No scattered-letter fuzzy matches. */
function rank(value: string, search: string, keywords?: string[]) {
  const q = search.trim().toLowerCase()
  if (!q) return 1
  const text = value.toLowerCase()
  if (text.startsWith(q)) return 1
  if (text.split(/\s+/).some((w) => w.startsWith(q))) return 0.8
  if (text.includes(q)) return 0.6
  if (keywords?.some((k) => k.toLowerCase().includes(q))) return 0.4
  return 0
}

const iconByPath = new Map(navItems.map((i) => [i.to, i.icon]))

const groupHeading =
  "[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-4 [&_[cmdk-group-heading]]:pb-2 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:tracking-wide [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group-heading]]:uppercase"

function Kbd({ children }: { children: string }) {
  return <kbd className="rounded-md border border-border bg-card px-1.5 py-0.5 font-sans text-[10px] font-medium text-foreground">{children}</kbd>
}

/**
 * Floating search: jump to any page or run a quick action. Opened from the header or with ⌘K / Ctrl K.
 * Styled like the design's overlays: white card, 16px radius, 24px title with a close button, filled field.
 */
export function CommandPalette({ open, onOpenChange }: Props) {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const [search, setSearch] = useState("")

  // Toggle from anywhere with ⌘K / Ctrl K.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        onOpenChange(!open)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onOpenChange])

  const handleOpenChange = (next: boolean) => {
    if (!next) setSearch("")
    onOpenChange(next)
  }

  const { pages, actions } = useMemo(() => {
    const go = (to: string) => () => navigate(to)
    const pages: Entry[] = moduleGroups.flatMap((g) =>
      g.pages.map((p) => ({ id: `page:${p.path}`, label: p.title, hint: g.label, icon: iconByPath.get(p.path) ?? "grid", keywords: [g.label], run: go(p.path) })),
    )
    const actions: Entry[] = [
      { id: "act:profile", label: "Edit business profile", hint: "Getting started", icon: "settings", keywords: ["company", "address", "timezone"], run: go("/getting-started?tab=profile") },
      { id: "act:ai", label: "Configure AI receptionist", hint: "Getting started", icon: "spark", keywords: ["voice", "greeting", "emergency"], run: go("/getting-started?tab=ai") },
      {
        id: "act:signout",
        label: "Sign out",
        hint: "Account",
        icon: "logout",
        keywords: ["log out", "logout"],
        run: () => {
          dispatch(signedOut())
          queryClient.clear()
          navigate("/login", { replace: true })
        },
      },
    ]
    return { pages, actions }
  }, [navigate, dispatch])

  const choose = (entry: Entry) => {
    handleOpenChange(false)
    entry.run()
  }

  const renderItem = (e: Entry) => (
    <CommandPrimitive.Item
      key={e.id}
      value={`${e.label} ${e.hint}`}
      keywords={e.keywords}
      onSelect={() => choose(e)}
      className="grid cursor-pointer grid-cols-[1.25rem_1fr_auto] items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] outline-none data-[selected=true]:bg-accent"
    >
      <Icon name={e.icon} />
      <span className="truncate">{e.label}</span>
      <span className="text-right text-[11px] text-muted-foreground">{e.hint}</span>
    </CommandPrimitive.Item>
  )

  const searching = search.trim() !== ""

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent showCloseButton={false} className="top-[18%] max-w-[calc(100%-2rem)] -translate-y-0 gap-0 overflow-hidden rounded-2xl border-border p-0 sm:max-w-[640px]">
        <div className="flex items-start justify-between gap-4 px-8 pt-7">
          <div>
            <DialogTitle className="text-2xl leading-8 font-semibold tracking-tight">Search</DialogTitle>
            <DialogDescription className="mt-1 text-xs text-muted-foreground">Jump to a page or run an action.</DialogDescription>
          </div>
          <button
            type="button"
            aria-label="Close search"
            onClick={() => handleOpenChange(false)}
            className="mt-1 grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Icon name="close" size={20} />
          </button>
        </div>

        <CommandPrimitive filter={rank} className="flex flex-col">
          <div className="px-8 pt-6 pb-2">
            <label className="relative block">
              <span className="sr-only">Search pages and actions</span>
              <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" />
              <CommandPrimitive.Input
                autoFocus
                value={search}
                onValueChange={setSearch}
                placeholder="Search pages and actions…"
                className="h-[42px] w-full rounded-lg border border-transparent bg-muted pr-3 pl-10 text-xs outline-none placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:bg-card focus-visible:ring-1 focus-visible:ring-foreground"
              />
            </label>
          </div>

          <CommandPrimitive.List className="thin-scrollbar max-h-[22rem] overflow-y-auto px-5 pb-3">
            <CommandPrimitive.Empty className="px-3 py-10 text-center text-xs text-muted-foreground">
              No results for “{search.trim()}”. Try a page name, like “invoices”.
            </CommandPrimitive.Empty>
            {searching ? (
              // One list while searching so the best match is first, whether it's a page or an action.
              <CommandPrimitive.Group heading="Results" className={groupHeading}>
                {[...actions, ...pages].map(renderItem)}
              </CommandPrimitive.Group>
            ) : (
              <>
                <CommandPrimitive.Group heading="Quick actions" className={groupHeading}>
                  {actions.map(renderItem)}
                </CommandPrimitive.Group>
                <CommandPrimitive.Group heading="Pages" className={groupHeading}>
                  {pages.map(renderItem)}
                </CommandPrimitive.Group>
              </>
            )}
          </CommandPrimitive.List>
        </CommandPrimitive>

        <div className="flex items-center gap-4 border-t border-border px-8 py-3 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd> to navigate
          </span>
          <span className="flex items-center gap-1.5">
            <Kbd>↵</Kbd> to open
          </span>
          <span className="ml-auto flex items-center gap-1.5">
            <Kbd>esc</Kbd> to close
          </span>
        </div>
      </DialogContent>
    </Dialog>
  )
}
