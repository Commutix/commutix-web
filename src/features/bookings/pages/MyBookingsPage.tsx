import { Link, Navigate } from 'react-router-dom'
import { AlertCircle, RefreshCw, Ticket } from 'lucide-react'
import { Button, EmptyState, Spinner } from '../../../shared/components'
import { useAuth } from '../../auth'
import { BookingCard } from '../components/BookingCard'
import { useMyBookings } from '../hooks/useBookings'

export function MyBookingsPage() {
  const { isStaff } = useAuth()
  const {
    data: bookings,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useMyBookings(!isStaff)

  if (isStaff) {
    return <Navigate to="/staff/bookings" replace />
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            My Bookings
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View your reservation codes, trip schedules, and payment status.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw
              className={`h-4 w-4 ${isFetching ? 'animate-spin' : ''}`}
            />
            Refresh
          </Button>
          <Link to="/">
            <Button>Browse Trips</Button>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-surface py-16">
          <Spinner label="Loading your bookings..." />
        </div>
      ) : isError ? (
        <EmptyState
          icon={<AlertCircle className="h-6 w-6 text-danger" />}
          title="Could not load bookings"
          description={
            error instanceof Error
              ? error.message
              : 'Please make sure the backend is running.'
          }
          action={<Button onClick={() => refetch()}>Retry</Button>}
        />
      ) : !bookings || bookings.length === 0 ? (
        <EmptyState
          icon={<Ticket className="h-6 w-6 text-slate-400" />}
          title="No bookings yet"
          description="Find an available intercity trip and book your first seat."
          action={
            <Link to="/">
              <Button>Browse Trips</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {bookings.map((booking) => (
            <BookingCard key={booking.id} booking={booking} />
          ))}
        </div>
      )}
    </div>
  )
}
