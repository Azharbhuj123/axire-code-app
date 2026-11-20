export interface StepFormProps<T> {
  stepNumber: number
  defaultValues: T
  onSubmit: (values: T) => void
  onBack?: () => void
  /** Pill shown above the heading for the first step. */
  eyebrow?: string
  /** Replaces the default "Save & continue" label. */
  submitLabel?: string
}
