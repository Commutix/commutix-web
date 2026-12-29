import { useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { Alert, Button, Input, Spinner } from '../../../shared/components'
import { BookingSummaryCard } from '../components/BookingSummaryCard'
import { useLookupBooking } from '../hooks/useBookings'
import type { BookingLookupParams } from '../types'

export function LookupBookingPage() {
  const [searchParams] = useSearchParams()
  const [bookingCode, setBookingCode] = useState(
    () => searchParams.get('code') ?? '',
  )
  const [lastName, setLastName] = useState('')
  const [submitted, setSubmitted] = useState<BookingLookupParams | null>(null)
  const [validationError, setValidationError] = useState<string | null>(null)

  const {
    data: booking,
    isLoading,
    isFetching,
    isError,
    error,
  } = useLookupBooking(submitted)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setValidationError(null)

    const trimmedCode = bookingCode.trim()
    const trimmedLastName = lastName.trim()

    if (!trimmedCode || !trimmedLastName) {
      setValidationError('Please enter both your booking code and last name.')
      return
    }

    setSubmitted({
      booking_code: trimmedCode.toUpperCase(),
      last_name: trimmedLastName,
    })
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Find Booking
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Enter your booking code and the passenger&apos;s last name to view
          reservation details.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm"
        noValidate
      >
        {validationError && <Alert>{validationError}</Alert>}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="lookup-booking-code"
            name="booking_code"
            label="Booking code"
            placeholder="e.g. CMX-1A2B3C4D"
            value={bookingCode}
            onChange={(e) => setBookingCode(e.target.value)}
            required
          />
          <Input
            id="lookup-last-name"
            name="last_name"
            label="Passenger last name"
            placeholder="e.g. Santoso"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            required
          />
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={isFetching}>
            <Search className="h-4 w-4" />
            {isFetching ? 'Searching...' : 'Find booking'}
          </Button>
        </div>
      </form>

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-surface py-14">
          <Spinner label="Looking up booking..." />
        </div>
      ) : isError ? (
        <Alert>
          {error instanceof Error
            ? error.message
            : 'No booking matched that booking code and last name.'}
        </Alert>
      ) : booking ? (
        <BookingSummaryCard booking={booking} />
      ) : null}
    </div>
  )
}
