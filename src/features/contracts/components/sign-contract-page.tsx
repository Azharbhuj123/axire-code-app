import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { BusinessClock } from "@/components/shared/business-clock"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { filledField } from "@/features/onboarding/field-styles"
import { useBusinessTimezone } from "@/hooks/use-business-timezone"
import { ApiError } from "@/services/api/client"
import { formatCurrency } from "@/utils/format"
import { useContract, useContractAction } from "../api/get-contracts"
import type { Contract } from "../types"

const Field = ({ label, value }: { label: string; value: string }) => (
  <div>
    <p className="text-[11px] font-semibold">{label}</p>
    <p className="mt-2 rounded-lg bg-muted px-3.5 py-3.5 text-xs">{value}</p>
  </div>
)

function Signer({ contract }: { contract: Contract }) {
  const navigate = useNavigate()
  const act = useContractAction()
  const [name, setName] = useState(contract.customerName)
  const [agreed, setAgreed] = useState(false)
  const [touched, setTouched] = useState(false)
  const signed = contract.status === "signed"
  const nameError = name.trim().length < 2 ? "Type your full name." : null
  const consentError = agreed ? null : "Please confirm you’ve reviewed the agreement."
  const range = `${contract.start} – ${contract.completion}`

  const sign = () => {
    setTouched(true)
    if (nameError || consentError) return
    act.mutate(
      { id: contract.id, action: "sign", name },
      { onSuccess: () => { toast.add({ title: "Contract signed.", description: "Demo only — no legally binding signature is collected." }); navigate(`/contracts?contract=${contract.id}`) }, onError: (e) => toast.add({ title: "Couldn’t sign", description: e.message }) },
    )
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.83fr)_minmax(0,1fr)]">
      <Card className="gap-0 p-7">
        <h2 className="text-[28px] leading-9 font-semibold tracking-tight">{contract.title} agreement</h2>
        <p className="mt-3 text-xs text-muted-foreground">
          {contract.number} · Evergreen Home Services ↔ {contract.customerName}
        </p>
        <div className="mt-8 space-y-5">
          <Field label="Scope" value={`${contract.title} · ${contract.address}`} />
          <Field label="Agreed price" value={`${formatCurrency(contract.total)} · Includes materials and labor`} />
          <Field label="Schedule" value={`${range} · Weather permitting`} />
        </div>
        <h3 className="mt-9 text-[17px] font-semibold">Terms & conditions</h3>
        <p className="mt-3 max-w-lg text-xs leading-5 text-muted-foreground">Written approval is required for changes to scope or price. Payment is due according to the agreed schedule. Work may be rescheduled for weather or safety.</p>
        <p className="mt-9 text-[11px] text-muted-foreground">Prototype agreement · This is not a legally binding document.</p>
      </Card>

      <Card className="gap-0 p-6">
        <h2 className="text-[26px] leading-8 font-semibold tracking-tight">Review. Agree. Sign.</h2>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">Please review the scope, pricing and terms before you sign.</p>
        {signed ? (
          <div className="mt-8 rounded-xl bg-accent p-5">
            <Badge variant="success" className="h-[25px] text-[10px]">✓ Signed</Badge>
            <p className="mt-4 font-[cursive] text-3xl italic">{contract.signedName}</p>
          </div>
        ) : (
          <>
            <div className="mt-8 space-y-2">
              <label htmlFor="sign-name" className="block text-[11px] font-semibold">Your name</label>
              <Input id="sign-name" className={filledField} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={touched && !!nameError} />
              {touched && nameError && <p role="alert" className="text-xs text-destructive">{nameError}</p>}
            </div>
            <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-xl bg-accent p-4 text-xs leading-5">
              <Checkbox checked={agreed} onCheckedChange={(v) => setAgreed(v === true)} className="mt-0.5" aria-invalid={touched && !!consentError} />
              <span>I’ve reviewed the agreement and consent to the terms.</span>
            </label>
            {touched && consentError && <p role="alert" className="mt-2 text-xs text-destructive">{consentError}</p>}
            <p className="mt-8 text-[11px] font-semibold">Signature preview</p>
            <p className="mt-3 min-h-10 font-[cursive] text-3xl italic">{name.trim()}</p>
            <Button className="mt-8 w-[170px]" disabled={act.isPending} onClick={sign}>
              {act.isPending ? "Signing…" : "Sign contract"}
            </Button>
            <p className="mt-8 text-[11px] leading-4 text-muted-foreground">No identity verification is performed. No legally binding signature is collected.</p>
          </>
        )}
      </Card>
    </div>
  )
}

export default function SignContractPage() {
  const { contractId } = useParams()
  const navigate = useNavigate()
  const [timezone, setTimezone] = useBusinessTimezone()
  const { data, isLoading, error, refetch } = useContract(contractId)
  const notFound = error instanceof ApiError && error.status === 404
  return (
    <>
      <PageHeader title="Contracts" description="Clear agreements. Confident starts." actions={<BusinessClock timezone={timezone} onTimezoneChange={setTimezone} />} />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Badge variant="success" className="h-[25px] text-[10px] uppercase">Customer view · Signing simulation</Badge>
        <Button variant="secondary" className="ml-auto w-[150px]" nativeButton={false} render={<Link to="/contracts" />}>Contracts</Button>
      </div>
      {error ? (
        <ErrorState title={notFound ? "We couldn’t find that contract" : "We couldn’t load this contract"} description={notFound ? "It may have been removed, or the link is wrong." : "Check your connection and try again."} details={error.message} onRetry={notFound ? () => navigate("/contracts") : () => void refetch()} />
      ) : isLoading || !data ? (
        <Skeleton className="h-[520px]" />
      ) : (
        <Signer key={data.id} contract={data} />
      )}
    </>
  )
}
