import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { Dropdown } from "@/components/forms/dropdown"
import { Icon } from "@/components/shared/icon"
import { filledField } from "@/features/onboarding/field-styles"
import { useCreateTicket } from "../api/get-support"
import { ticketCategories, type TicketPriority } from "../types"

interface Props {
  open: boolean
  onOpenChange: (o: boolean) => void
  /** Prefills from a chat hand-off. */
  initial?: { subject?: string; message?: string; category?: string }
  onCreated?: (id: string) => void
}

export function TicketDialog({ open, onOpenChange, initial, onCreated }: Props) {
  const create = useCreateTicket()
  const [subject, setSubject] = useState(initial?.subject ?? "")
  const [category, setCategory] = useState(initial?.category ?? ticketCategories[0])
  const [priority, setPriority] = useState<TicketPriority>("normal")
  const [message, setMessage] = useState(initial?.message ?? "")
  const [error, setError] = useState<string | null>(null)

  const submit = () => {
    if (subject.trim().length < 4) return setError("Give your request a short subject.")
    if (message.trim().length < 10) return setError("Tell us a little more so we can help — at least 10 characters.")
    create.mutate({ subject, category, priority, message }, {
      onSuccess: (t) => { toast.add({ title: `Request ${t.id} sent.`, description: "We reply within 4 business hours." }); onOpenChange(false); onCreated?.(t.id) },
      onError: (e) => setError(e.message),
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="max-h-[92svh] gap-0 overflow-y-auto rounded-2xl p-8 sm:max-w-[560px]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <DialogTitle className="text-2xl leading-8 font-semibold tracking-tight">Contact support</DialogTitle>
            <DialogDescription className="mt-1 text-xs text-muted-foreground">A person reads every request. Include what you expected and what happened.</DialogDescription>
          </div>
          <button type="button" aria-label="Close" onClick={() => onOpenChange(false)} className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"><Icon name="close" size={20} /></button>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2"><label htmlFor="tk-subject" className="block text-[11px] font-semibold">Subject</label><Input id="tk-subject" className={filledField} value={subject} onChange={(e) => { setSubject(e.target.value); setError(null) }} /></div>
          <div className="space-y-2"><label htmlFor="tk-cat" className="block text-[11px] font-semibold">Topic</label><Dropdown id="tk-cat" className={filledField} value={category} onChange={setCategory} options={ticketCategories.map((c) => ({ value: c, label: c }))} /></div>
          <div className="space-y-2"><label htmlFor="tk-pri" className="block text-[11px] font-semibold">Priority</label><Dropdown id="tk-pri" className={filledField} value={priority} onChange={(v) => setPriority(v as TicketPriority)} options={[{ value: "normal", label: "Normal · 4 business hours" }, { value: "high", label: "High · 1 business hour" }]} /></div>
          <div className="space-y-2 sm:col-span-2"><label htmlFor="tk-msg" className="block text-[11px] font-semibold">Message</label><Textarea id="tk-msg" rows={6} className="rounded-lg border-transparent bg-muted text-xs" value={message} onChange={(e) => { setMessage(e.target.value); setError(null) }} /></div>
        </div>
        {error && <p role="alert" className="mt-4 text-xs text-destructive">{error}</p>}
        <div className="mt-7 flex justify-end gap-3">
          <Button variant="secondary" className="w-[110px]" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button className="w-[150px]" disabled={create.isPending} onClick={submit}>{create.isPending ? "Sending…" : "Send request"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
