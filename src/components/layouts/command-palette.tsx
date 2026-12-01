import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Command as CommandPrimitive } from "cmdk"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { Icon, type IconName } from "@/components/shared/icon"
import { moduleGroups } from "@/app/config/modules"
import { navItems } from "@/app/config/navigation"
import { useAppDispatch } from "@/app/store/hooks"
import { signedOut } from "@/store/slices/auth-slice"
import { queryClient } from "@/app/providers/query-client"
import { searchEntries, type SearchEntry } from "@/features/search/search-core"
import { useSearchIndex } from "@/features/search/use-search-index"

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
  /** Destructive actions such as signing out are shown in red. */
  danger?: boolean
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="top-[14%] max-w-[calc(100%-2rem)] -translate-y-0 gap-0 overflow-hidden rounded-2xl border-border p-0 sm:max-w-[680px]">
        <PaletteBody onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

/** Mounted only while the search is open, so the records it searches load on demand. */
function PaletteBody({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const [search, setSearch] = useState("")
  const { entries, loading } = useSearchIndex(search)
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
        danger: true,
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
    onClose()
    entry.run()
  }

  const renderItem = (e: Entry) => (
    <CommandPrimitive.Item
      key={e.id}
      value={`${e.label} ${e.hint}`}
      keywords={e.keywords}
      onSelect={() => choose(e)}
      className={cn("grid cursor-pointer grid-cols-[1.25rem_1fr_auto] items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] outline-none data-[selected=true]:bg-accent", e.danger && "font-semibold text-destructive data-[selected=true]:bg-destructive-muted")}
    >
      <Icon name={e.icon} className={e.danger ? "text-destructive" : undefined} />
      <span className="truncate">{e.label}</span>
      <span className="text-right text-[11px] text-muted-foreground">{e.hint}</span>
    </CommandPrimitive.Item>
  )

  const searching = search.trim() !== ""
  const quickMatches = useMemo(() => (searching ? [...actions, ...pages].filter((e) => rank(`${e.label} ${e.hint}`, search, e.keywords) > 0).slice(0, 6) : []), [actions, pages, search, searching])
  const groups = useMemo(() => (searching ? searchEntries(entries, search, 5) : []), [entries, search, searching])
  const open = (e: SearchEntry) => {
    onClose()
    navigate(e.to)
  }
  const total = quickMatches.length + groups.reduce((n, g) => n + g.entries.length, 0)

  return (
    <>
      <div className="flex items-start justify-between gap-4 px-8 pt-7">
        <div>
          <DialogTitle className="text-2xl leading-8 font-semibold tracking-tight">Search</DialogTitle>
          <DialogDescription className="mt-1 text-xs text-muted-foreground">Find any lead, customer, quote, invoice, job, call or page.</DialogDescription>
        </div>
        <button type="button" aria-label="Close search" onClick={onClose} className="mt-1 grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
          <Icon name="close" size={20} />
        </button>
      </div>

      <CommandPrimitive shouldFilter={false} loop className="flex flex-col">
        <div className="px-8 pt-6 pb-2">
          <label className="relative block">
            <span className="sr-only">Search everything</span>
            <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2" />
            <CommandPrimitive.Input autoFocus value={search} onValueChange={setSearch} placeholder="Search names, numbers, emails, addresses, phone numbers…" className="h-[42px] w-full rounded-lg border border-transparent bg-muted pr-3 pl-10 text-xs outline-none placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:bg-card focus-visible:ring-1 focus-visible:ring-foreground" />
          </label>
        </div>

        <CommandPrimitive.List className="thin-scrollbar max-h-[24rem] overflow-y-auto px-5 pb-3">
          {searching && total === 0 && !loading && <div className="px-3 py-10 text-center text-xs text-muted-foreground">No results for “{search.trim()}”. Try a name, an invoice number like INV-3042, or a page name.</div>}
          {searching && total === 0 && loading && <div className="px-3 py-10 text-center text-xs text-muted-foreground">Searching…</div>}
          {searching ? (
            <>
              {quickMatches.length > 0 && <CommandPrimitive.Group heading="Pages & actions" className={groupHeading}>{quickMatches.map(renderItem)}</CommandPrimitive.Group>}
              {groups.map((g) => (
                <CommandPrimitive.Group key={g.group} heading={g.group} className={groupHeading}>
                  {g.entries.map((e) => (
                    <CommandPrimitive.Item key={e.id} value={e.id} onSelect={() => open(e)} className="grid cursor-pointer grid-cols-[1.25rem_minmax(0,1fr)_auto] items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] outline-none data-[selected=true]:bg-accent">
                      <Icon name={e.icon} />
                      <span className="min-w-0"><span className="block truncate">{e.label}</span><span className="mt-0.5 block truncate text-[11px] text-muted-foreground">{e.hint}</span></span>
                      <span className="text-right text-[10px] text-muted-foreground">{e.group.replace(/s$/, "")}</span>
                    </CommandPrimitive.Item>
                  ))}
                </CommandPrimitive.Group>
              ))}
            </>
          ) : (
            <>
              <CommandPrimitive.Group heading="Quick actions" className={groupHeading}>{actions.map(renderItem)}</CommandPrimitive.Group>
              <CommandPrimitive.Group heading="Pages" className={groupHeading}>{pages.map(renderItem)}</CommandPrimitive.Group>
            </>
          )}
        </CommandPrimitive.List>
      </CommandPrimitive>

      <div className="flex items-center gap-4 border-t border-border px-8 py-3 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5"><Kbd>↑</Kbd><Kbd>↓</Kbd> to navigate</span>
        <span className="flex items-center gap-1.5"><Kbd>↵</Kbd> to open</span>
        <span className="ml-auto flex items-center gap-1.5"><Kbd>esc</Kbd> to close</span>
      </div>
    </>
  )
}
