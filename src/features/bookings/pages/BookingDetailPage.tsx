import { Link, useLocation, useParams } from 'react-router-dom'
import { AlertCircle, ArrowLeft } from 'lucide-react'
import { Alert, Button, EmptyState, Spinner } from '../../../shared/components'
import { BookingSummaryCard } from '../components/BookingSummaryCard'
import { useMyBooking } from '../hooks/useBookings'

export function BookingDetailPage() {
  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const state = location.state as { created?: boolean } | null
  const bookingId = Number(id)

  const {
    data: booking,
    isLoading,
    isError,
    error,
    refetch,
  } = useMyBooking(bookingId)

  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    return (
      <div className="mx-auto max-w-xl py-12">
        <EmptyState
          icon={<AlertCircle className="h-6 w-6 text-danger" />}
          title="Invalid booking ID"
          description="The booking link you opened is not valid."
          action={
            <Link to="/bookings">
              <Button variant="outline">Back to My Bookings</Button>
            </Link>
          }
        />
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="py-20">
        <Spinner label="Loading booking details..." />
      </div>
    )
  }

  if (isError || !booking) {
    return (
      <div className="mx-auto max-w-xl py-12">
        <EmptyState
          icon={<AlertCircle className="h-6 w-6 text-danger" />}
          title="Booking not found"
          description={
            error instanceof Error
              ? error.message
              : 'This booking may not exist or belongs to another account.'
          }
          action={
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => refetch()}>
                Retry
              </Button>
              <Link to="/bookings">
                <Button>My Bookings</Button>
              </Link>
            </div>
          }
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to="/bookings"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to my bookings
        </Link>
      </div>

      {state?.created && (
        <Alert tone="success">
          Booking confirmed! Save your booking code{' '}
          <span className="font-mono font-semibold">{booking.booking_code}</span>{' '}
          for reference. Payment status is currently pending.
        </Alert>
      )}

      <BookingSummaryCard booking={booking} />
    </div>
  )
}
