import { useState, type FormEvent } from 'react'
import { ApiError } from '../../../shared/api/errors'
import { Alert, Button, Modal } from '../../../shared/components'
import { toPassengerPayload, validatePassengerValues } from '../passengerForm'
import type {
  Passenger,
  PassengerCreatePayload,
  PassengerFieldErrors,
  PassengerFormValues,
} from '../types'
import { PassengerFields } from './PassengerFields'

interface PassengerFormModalProps {
  initialPassenger?: Passenger | null
  isSubmitting: boolean
  onClose: () => void
  onSubmit: (payload: PassengerCreatePayload) => Promise<void>
}

export function PassengerFormModal({
  initialPassenger,
  isSubmitting,
  onClose,
  onSubmit,
}: PassengerFormModalProps) {
  const isEditing = Boolean(initialPassenger)

  const [values, setValues] = useState<PassengerFormValues>({
    full_name: initialPassenger?.full_name ?? '',
    phone: initialPassenger?.phone ?? '',
    email: initialPassenger?.email ?? '',
  })
  const [fieldErrors, setFieldErrors] = useState<PassengerFieldErrors>({})
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    const validationErrors = validatePassengerValues(values)
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      return
    }
    setFieldErrors({})

    try {
      await onSubmit(toPassengerPayload(values))
      onClose()
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not save passenger details. Please try again.',
      )
    }
  }

  return (
    <Modal
      title={isEditing ? 'Edit passenger' : 'Add saved passenger'}
      subtitle={
        isEditing
          ? 'Update details for future bookings.'
          : 'Save passenger details for faster checkout.'
      }
      titleId="passenger-modal-title"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4 p-6" noValidate>
        {error && <Alert>{error}</Alert>}

        <PassengerFields
          values={values}
          errors={fieldErrors}
          disabled={isSubmitting}
          idPrefix="saved-passenger"
          onChange={setValues}
        />

        <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? 'Saving...'
              : isEditing
                ? 'Save changes'
                : 'Add passenger'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
