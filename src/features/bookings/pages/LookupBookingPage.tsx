import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { RefreshCw, Search } from 'lucide-react'
import { Alert, Button, Input, Spinner } from '../../../shared/components'
import { BookingSummaryCard } from '../components/BookingSummaryCard'
import { useLookupBooking, useVerifySession } from '../hooks/useBookings'
import type {
  BookingLookupParams,
  PaymentVerificationResponse,
} from '../types'

export function LookupBookingPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [bookingCode, setBookingCode] = useState(
    () => searchParams.get('code') ?? '',
  )
  const [lastName, setLastName] = useState('')
  const [submitted, setSubmitted] = useState<BookingLookupParams | null>(null)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [verification, setVerification] =
    useState<PaymentVerificationResponse | null>(null)
  const [verificationError, setVerificationError] = useState<string | null>(
    null,
  )
  const [pendingSessionId, setPendingSessionId] = useState<string | null>(null)
  const handledSessionRef = useRef<string | null>(null)

  const verifySession = useVerifySession()
  const { mutateAsync: verifySessionAsync } = verifySession
  const {
    data: booking,
    isLoading,
    isFetching,
    isError,
    error,
  } = useLookupBooking(submitted)

  const returnSessionId = searchParams.get('session_id')
  const returnCancelled = searchParams.get('payment') === 'cancelled'

  useEffect(() => {
    if (!returnSessionId) return
    const key = `${returnSessionId}:${returnCancelled}`
    if (handledSessionRef.current === key) return
    handledSessionRef.current = key

    setVerificationError(null)
    verifySessionAsync({ session_id: returnSessionId, cancel: returnCancelled })
      .then((result) => {
        setVerification(result)
        setPendingSessionId(
          result.payment_status === 'pending' ? returnSessionId : null,
        )
      })
      .catch((err) => {
        setVerificationError(
          err instanceof Error
            ? err.message
            : 'Could not verify your payment status.',
        )
      })
      .finally(() => {
        setSearchParams(
          (prev) => {
            const next = new URLSearchParams(prev)
            next.delete('session_id')
            next.delete('payment')
            return next
          },
          { replace: true },
        )
      })
  }, [returnSessionId, returnCancelled, verifySessionAsync, setSearchParams])

  async function handleRecheckPayment() {
    if (!pendingSessionId) return
    setVerificationError(null)
    try {
      const result = await verifySession.mutateAsync({
        session_id: pendingSessionId,
      })
      setVerification(result)
      setPendingSessionId(
        result.payment_status === 'pending' ? pendingSessionId : null,
      )
    } catch (err) {
      setVerificationError(
        err instanceof Error
          ? err.message
          : 'Could not verify your payment status.',
      )
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setValidationError(null)
    setVerification(null)
    setVerificationError(null)
    setPendingSessionId(null)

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
          Enter your booking code and any passenger&apos;s last name to view
          paid reservation details.
        </p>
      </div>

      {verifySession.isPending && (
        <div className="rounded-2xl border border-slate-200 bg-surface py-10">
          <Spinner label="Verifying your payment..." />
        </div>
      )}

      {verificationError && <Alert>{verificationError}</Alert>}

      {verification && verification.verified && verification.booking && (
        <div className="space-y-4">
          <Alert tone="success">
            Payment verified! Save your booking code{' '}
            <span className="font-mono font-semibold">
              {verification.booking.booking_code}
            </span>{' '}
            and a passenger&apos;s last name to look up this reservation
            anytime.
          </Alert>
          <BookingSummaryCard booking={verification.booking} />
        </div>
      )}

      {verification && verification.payment_status === 'failed' && (
        <Alert tone="error">
          {verification.message}{' '}
          <Link to="/" className="font-semibold underline">
            Browse trips
          </Link>{' '}
          to try booking again.
        </Alert>
      )}

      {verification && verification.payment_status === 'pending' && (
        <Alert tone="warning">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>
              {verification.message} Bookings can only be looked up after
              payment succeeds.
            </span>
            {pendingSessionId && (
              <Button
                size="sm"
                variant="outline"
                disabled={verifySession.isPending}
                onClick={handleRecheckPayment}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Check again
              </Button>
            )}
          </div>
        </Alert>
      )}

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
            : 'No paid booking matched that booking code and last name.'}
        </Alert>
      ) : booking ? (
        <BookingSummaryCard booking={booking} />
      ) : null}
    </div>
  )
}
