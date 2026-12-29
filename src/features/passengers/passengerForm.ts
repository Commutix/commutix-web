import type {
  PassengerCreatePayload,
  PassengerFieldErrors,
  PassengerFormValues,
} from './types'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validatePassengerValues(
  values: PassengerFormValues,
): PassengerFieldErrors {
  const errors: PassengerFieldErrors = {}
  const trimmedEmail = values.email.trim()

  if (!values.full_name.trim()) {
    errors.full_name = 'Full name is required.'
  }
  if (!values.phone.trim()) {
    errors.phone = 'Phone number is required.'
  }
  if (trimmedEmail && !EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address.'
  }

  return errors
}

export function toPassengerPayload(
  values: PassengerFormValues,
): PassengerCreatePayload {
  const trimmedEmail = values.email.trim()
  return {
    full_name: values.full_name.trim(),
    phone: values.phone.trim(),
    // Send null (not "") so FastAPI EmailStr validation accepts an optional blank email.
    email: trimmedEmail || null,
  }
}
