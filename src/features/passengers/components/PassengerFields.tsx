import { Input } from '../../../shared/components'
import type { PassengerFieldErrors, PassengerFormValues } from '../types'

interface PassengerFieldsProps {
  values: PassengerFormValues
  errors?: PassengerFieldErrors
  disabled?: boolean
  idPrefix?: string
  onChange: (next: PassengerFormValues) => void
}

export function PassengerFields({
  values,
  errors,
  disabled = false,
  idPrefix = 'passenger',
  onChange,
}: PassengerFieldsProps) {
  return (
    <div className="space-y-4">
      <Input
        id={`${idPrefix}-full-name`}
        name="full_name"
        label="Full name"
        placeholder="e.g. Budi Santoso"
        autoComplete="name"
        value={values.full_name}
        error={errors?.full_name}
        disabled={disabled}
        onChange={(e) => onChange({ ...values, full_name: e.target.value })}
        required
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          id={`${idPrefix}-phone`}
          name="phone"
          type="tel"
          label="Phone number"
          placeholder="e.g. +62 812 3456 7890"
          autoComplete="tel"
          value={values.phone}
          error={errors?.phone}
          disabled={disabled}
          onChange={(e) => onChange({ ...values, phone: e.target.value })}
          required
        />
        <Input
          id={`${idPrefix}-email`}
          name="email"
          type="email"
          label="Email (optional)"
          placeholder="budi@example.com"
          autoComplete="email"
          value={values.email}
          error={errors?.email}
          disabled={disabled}
          onChange={(e) => onChange({ ...values, email: e.target.value })}
        />
      </div>
    </div>
  )
}
