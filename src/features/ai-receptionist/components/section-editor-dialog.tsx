import { Controller, useForm, type FieldValues, type Resolver } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Dropdown } from "@/components/forms/dropdown"
import { FormField } from "@/components/forms/form-field"
import { PhoneInput } from "@/components/forms/phone-input"
import { Icon } from "@/components/shared/icon"
import { filledField } from "@/features/onboarding/field-styles"
import { agentSchemas, type AgentConfig, type AgentSectionId } from "../schemas"
import type { FieldDef, SectionDef } from "../section-defs"

interface Props {
  section: SectionDef | null
  config: AgentConfig
  onClose: () => void
  onSave: (id: AgentSectionId, values: unknown) => void
}

function SwitchRow({ id, label, hint, checked, onChange }: { id: string; label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg bg-muted px-4 py-3">
      <label htmlFor={id} className="cursor-pointer">
        <span className="block text-xs font-semibold">{label}</span>
        {hint && <span className="block text-[11px] text-muted-foreground">{hint}</span>}
      </label>
      <Switch id={id} aria-label={label} className="cursor-pointer" checked={checked} onCheckedChange={onChange} />
    </div>
  )
}

function Field({ def, form }: { def: FieldDef; form: ReturnType<typeof useForm<FieldValues>> }) {
  const { control, register, formState } = form
  const error = formState.errors[def.name] as { message?: string } | undefined
  const id = `agent-${def.name}`
  const fieldError = error?.message ? ({ type: "validate", message: error.message } as const) : undefined

  switch (def.kind) {
    case "text":
      return (
        <FormField label={def.label} htmlFor={id} error={fieldError}>
          <Input id={id} className={filledField} aria-invalid={!!error} {...register(def.name)} />
          {def.hint && <p className="text-[11px] text-muted-foreground">{def.hint}</p>}
        </FormField>
      )
    case "textarea":
      return (
        <FormField label={def.label} htmlFor={id} error={fieldError}>
          <Textarea id={id} rows={def.rows ?? 4} className="min-h-24 border-transparent bg-muted text-xs" aria-invalid={!!error} {...register(def.name)} />
          {def.hint && <p className="text-[11px] text-muted-foreground">{def.hint}</p>}
        </FormField>
      )
    case "select":
      return (
        <FormField label={def.label} htmlFor={id} error={fieldError}>
          <Controller control={control} name={def.name} render={({ field }) => <Dropdown id={id} value={String(field.value ?? "")} onChange={field.onChange} onBlur={field.onBlur} options={def.options as never} className={filledField} />} />
        </FormField>
      )
    case "phone":
      return (
        <FormField label={def.label} htmlFor={id} error={fieldError}>
          <Controller control={control} name={def.name} render={({ field, fieldState }) => <PhoneInput id={id} value={String(field.value ?? "")} onChange={field.onChange} onBlur={field.onBlur} invalid={!!fieldState.error} />} />
        </FormField>
      )
    case "switch":
      return <Controller control={control} name={def.name} render={({ field }) => <SwitchRow id={id} label={def.label} hint={def.hint} checked={Boolean(field.value)} onChange={field.onChange} />} />
    case "checks":
      return (
        <fieldset className="space-y-2">
          <legend className="text-[11px] font-semibold">{def.label}</legend>
          <Controller
            control={control}
            name={def.name}
            render={({ field }) => {
              const value = (field.value ?? []) as string[]
              return (
                <div className="flex flex-wrap gap-3">
                  {def.options.map((o) => (
                    <label key={o.value} className="flex cursor-pointer items-center gap-2 rounded-lg bg-muted px-3.5 py-2.5 text-xs font-medium">
                      <Checkbox
                        checked={value.includes(o.value)}
                        onCheckedChange={(on) => field.onChange(on ? [...value, o.value] : value.filter((v) => v !== o.value))}
                        className="cursor-pointer"
                      />
                      {o.label}
                    </label>
                  ))}
                </div>
              )
            }}
          />
          {error?.message && (
            <p role="alert" className="text-xs text-destructive">
              {error.message}
            </p>
          )}
        </fieldset>
      )
  }
}

function EditorForm({ section, config, onClose, onSave }: Required<Props> & { section: SectionDef }) {
  const schema = agentSchemas[section.id]
  const form = useForm<FieldValues>({ resolver: zodResolver(schema) as unknown as Resolver<FieldValues>, defaultValues: config[section.id] as FieldValues })
  const submit = form.handleSubmit((values) => onSave(section.id, values))

  return (
    <form onSubmit={submit} noValidate>
      <div className="flex items-start justify-between gap-4">
        <div>
          <DialogTitle className="text-2xl leading-8 font-semibold tracking-tight">{section.title}</DialogTitle>
          <DialogDescription className="mt-1 text-xs text-muted-foreground">{section.description}</DialogDescription>
        </div>
        <button type="button" aria-label="Close" onClick={onClose} className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
          <Icon name="close" size={20} />
        </button>
      </div>
      <div className="mt-8 space-y-5">
        {section.fields.map((def) => (
          <Field key={def.name} def={def} form={form} />
        ))}
      </div>
      <div className="mt-10 flex justify-end gap-4">
        <Button type="button" variant="secondary" className="w-[150px]" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" className="w-[150px]">
          Apply changes
        </Button>
      </div>
    </form>
  )
}

/** Edits one configuration section. "Apply changes" updates the draft; "Save agent settings" commits it. */
export function SectionEditorDialog({ section, config, onClose, onSave }: Props) {
  return (
    <Dialog open={section !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent showCloseButton={false} className="max-h-[90svh] gap-0 overflow-y-auto rounded-2xl p-8 sm:max-w-[560px]">
        {section && <EditorForm key={section.id} section={section} config={config} onClose={onClose} onSave={onSave} />}
      </DialogContent>
    </Dialog>
  )
}
