import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { Command as CommandPrimitive } from "cmdk"
import { CheckIcon, ChevronDownIcon, SearchIcon } from "lucide-react"
import { Controller, type Control, type FieldValues, type Path } from "react-hook-form"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

export interface DropdownOption {
  value: string
  label: string
}

interface DropdownProps {
  id?: string
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  options: readonly DropdownOption[]
  placeholder?: string
  invalid?: boolean
  disabled?: boolean
  className?: string
  /** Extra classes for the popup, e.g. a wider panel than the trigger. */
  contentClassName?: string
  /** Compact rendering of the selected option inside the trigger (the list still shows full labels). */
  renderValue?: (option: DropdownOption) => ReactNode
  /** Custom row content in the list. Defaults to the label. */
  renderOption?: (option: DropdownOption) => ReactNode
  /** Show a search box. Defaults to on for long lists (more than 12 options). */
  searchable?: boolean
}

const SEARCH_THRESHOLD = 12

const triggerBase =
  "h-10 w-full cursor-pointer rounded-lg border-input bg-card px-3 py-0 text-sm data-[size=default]:h-10 data-popup-open:border-foreground aria-invalid:border-destructive"

const panelBase = "thin-scrollbar rounded-xl border-border bg-popover p-1.5 shadow-lg"

/** Custom (non-native) dropdown. Long lists get a search box automatically. */
export function Dropdown(props: DropdownProps) {
  const searchable = props.searchable ?? props.options.length > SEARCH_THRESHOLD
  return searchable ? <SearchableDropdown {...props} /> : <SimpleDropdown {...props} />
}

function SimpleDropdown({ id, value, onChange, onBlur, options, placeholder = "Select…", invalid, disabled, className, contentClassName, renderValue, renderOption }: DropdownProps) {
  return (
    <Select value={value === "" ? null : value} onValueChange={(v) => onChange(v ?? "")} items={options as DropdownOption[]} disabled={disabled || options.length === 0}>
      <SelectTrigger id={id} onBlur={onBlur} aria-invalid={invalid || undefined} className={cn(triggerBase, className)}>
        <SelectValue placeholder={placeholder}>
          {renderValue
            ? (v: unknown) => {
                const option = options.find((o) => o.value === v)
                return option ? renderValue(option) : placeholder
              }
            : undefined}
        </SelectValue>
      </SelectTrigger>
      <SelectContent
        align="start"
        sideOffset={6}
        alignItemWithTrigger={false}
        className={cn(panelBase, "max-h-72 min-w-(--anchor-width)", contentClassName)}
      >
        {options.length === 0 && <p className="px-3 py-3 text-xs text-muted-foreground">Nothing to choose from yet.</p>}
        {options.map((o) => (
          <SelectItem
            key={o.value}
            value={o.value}
            className="h-9 cursor-pointer rounded-lg py-0 pr-9 pl-3 text-[13px] focus:bg-accent data-selected:font-semibold [&_svg]:text-success"
          >
            {renderOption ? renderOption(o) : o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function SearchableDropdown({ id, value, onChange, onBlur, options, placeholder = "Select…", invalid, disabled, className, contentClassName, renderValue, renderOption }: DropdownProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const selected = useMemo(() => options.find((o) => o.value === value), [options, value])
  // cmdk highlights by item value; start the highlight on the current choice.
  const [highlight, setHighlight] = useState(selected?.label ?? "")
  const listRef = useRef<HTMLDivElement>(null)

  // Bring the current choice into view when the list opens.
  useEffect(() => {
    if (!open) return
    const frame = requestAnimationFrame(() => listRef.current?.querySelector('[data-chosen="true"]')?.scrollIntoView({ block: "center" }))
    return () => cancelAnimationFrame(frame)
  }, [open])

  const handleOpenChange = (next: boolean) => {
    setOpen(next)
    if (next) {
      setQuery("")
      setHighlight(selected?.label ?? "")
    } else {
      onBlur?.()
    }
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        id={id}
        disabled={disabled}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-invalid={invalid || undefined}
        className={cn(
          "flex items-center justify-between gap-2 border text-left outline-none transition-colors focus-visible:border-foreground focus-visible:ring-1 focus-visible:ring-foreground disabled:cursor-not-allowed disabled:opacity-50",
          triggerBase,
          className,
        )}
      >
        <span className={cn("flex min-w-0 flex-1 items-center truncate", !selected && "text-muted-foreground")}>
          {selected ? (renderValue ? renderValue(selected) : selected.label) : placeholder}
        </span>
        <ChevronDownIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="start" sideOffset={6} className={cn(panelBase, "w-(--anchor-width) min-w-64 gap-0 p-0", contentClassName)}>
        <CommandPrimitive shouldFilter value={highlight} onValueChange={setHighlight} className="flex flex-col">
          <div className="flex items-center gap-2 border-b border-border px-3">
            <SearchIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
            <CommandPrimitive.Input
              autoFocus
              value={query}
              onValueChange={setQuery}
              placeholder="Search…"
              aria-label="Search options"
              className="h-10 w-full bg-transparent text-[13px] outline-none placeholder:text-muted-foreground"
            />
          </div>
          <CommandPrimitive.List ref={listRef} className="thin-scrollbar max-h-64 overflow-y-auto p-1.5">
            <CommandPrimitive.Empty className="px-3 py-6 text-center text-xs text-muted-foreground">No results found.</CommandPrimitive.Empty>
            {options.map((o) => (
              <CommandPrimitive.Item
                key={o.value}
                value={o.label}
                data-chosen={o.value === value}
                onSelect={() => {
                  onChange(o.value)
                  handleOpenChange(false)
                }}
                className="flex h-9 cursor-pointer items-center gap-2 rounded-lg px-3 text-[13px] outline-none data-[selected=true]:bg-accent data-[chosen=true]:font-semibold"
              >
                <span className="flex min-w-0 flex-1 items-center">{renderOption ? renderOption(o) : <span className="truncate">{o.label}</span>}</span>
                {o.value === value && <CheckIcon aria-hidden className="size-4 shrink-0 text-success" />}
              </CommandPrimitive.Item>
            ))}
          </CommandPrimitive.List>
        </CommandPrimitive>
      </PopoverContent>
    </Popover>
  )
}

interface FormDropdownProps<T extends FieldValues> extends Omit<DropdownProps, "value" | "onChange" | "onBlur"> {
  control: Control<T>
  name: Path<T>
}

/** Dropdown wired to react-hook-form. */
export function FormDropdown<T extends FieldValues>({ control, name, ...props }: FormDropdownProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Dropdown {...props} value={String(field.value ?? "")} onChange={field.onChange} onBlur={field.onBlur} invalid={props.invalid ?? !!fieldState.error} />
      )}
    />
  )
}

/** Switch wired to react-hook-form. */
export function FormSwitch<T extends FieldValues>({ control, name, id, label }: { control: Control<T>; name: Path<T>; id: string; label: string }) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Switch id={id} aria-label={label} className="cursor-pointer" checked={Boolean(field.value)} onCheckedChange={field.onChange} onBlur={field.onBlur} />
      )}
    />
  )
}
