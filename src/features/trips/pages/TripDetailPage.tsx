import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Clock,
  Users,
} from 'lucide-react'
import { Alert, Button, EmptyState, Spinner } from '../../../shared/components'
import {
  formatDate,
  formatDateTime,
  formatDuration,
  formatIDR,
  formatTime,
} from '../../../shared/utils/format'
import {
  BookingForm,
  BookingSummaryCard,
  type Booking,
} from '../../bookings'
import { SeatAvailabilityBadge } from '../components/SeatAvailabilityBadge'
import { useTrip } from '../hooks/useTrips'

export function TripDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const tripId = Number(id)
  const { data: trip, isLoading, isError, error, refetch } = useTrip(tripId)
  const [guestBooking, setGuestBooking] = useState<Booking | null>(null)

  function handleBookingSuccess(booking: Booking) {
    if (booking.user_id !== null) {
      navigate(`/bookings/${booking.id}`, { state: { created: true } })
      return
    }
    setGuestBooking(booking)
  }

  if (!Number.isInteger(tripId) || tripId <= 0) {
    return (
      <div className="mx-auto max-w-xl py-12">
        <EmptyState
          icon={<AlertCircle className="h-6 w-6 text-danger" />}
          title="Invalid trip ID"
          description="The trip link you opened is not valid."
          action={
            <Link to="/">
              <Button variant="outline">Back to Trips</Button>
            </Link>
          }
        />
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="py-20">
        <Spinner label="Loading trip details..." />
      </div>
    )
  }

  if (isError || !trip) {
    return (
      <div className="mx-auto max-w-xl py-12">
        <EmptyState
          icon={<AlertCircle className="h-6 w-6 text-danger" />}
          title="Trip not found"
          description={
            error instanceof Error
              ? error.message
              : 'This trip may have been removed or is unavailable.'
          }
          action={
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => refetch()}>
                Retry
              </Button>
              <Link to="/">
                <Button>Back to Trips</Button>
              </Link>
            </div>
          }
        />
      </div>
    )
  }

  const duration = formatDuration(trip.departure_time, trip.arrival_time)

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all trips
        </Link>
      </div>

      <article className="overflow-hidden rounded-2xl border border-slate-200 bg-surface shadow-sm">
        <div className="border-b border-slate-100 bg-slate-50/70 px-6 py-5 sm:px-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Trip #{trip.id}
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                {trip.origin} to {trip.destination}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  {formatDate(trip.departure_time)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-slate-400" />
                  {duration}
                </span>
              </div>
            </div>
            <SeatAvailabilityBadge seats={trip.available_seats} />
          </div>
        </div>

        <div className="space-y-8 p-6 sm:p-8">
          {/* Timeline */}
          <div className="space-y-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Schedule Timeline
            </h2>
            <div className="relative space-y-6 pl-7">
              <div className="absolute bottom-2 left-[9px] top-2 w-0.5 bg-slate-200" />

              <div className="relative flex items-start justify-between gap-4">
                <span className="absolute -left-7 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-primary bg-white" />
                <div>
                  <p className="font-semibold text-slate-900">{trip.origin}</p>
                  <p className="text-xs text-slate-500">Departure</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-lg font-semibold text-slate-900">
                    {formatTime(trip.departure_time)}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatDate(trip.departure_time)}
                  </p>
                </div>
              </div>

              <div className="relative flex items-center text-xs font-medium text-slate-500">
                <span className="rounded-full bg-slate-100 px-2.5 py-1">
                  Estimated duration: {duration}
                </span>
              </div>

              <div className="relative flex items-start justify-between gap-4">
                <span className="absolute -left-7 top-1.5 h-3.5 w-3.5 rounded-full bg-secondary" />
                <div>
                  <p className="font-semibold text-slate-900">
                    {trip.destination}
                  </p>
                  <p className="text-xs text-slate-500">Arrival</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-lg font-semibold text-slate-900">
                    {formatTime(trip.arrival_time)}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatDate(trip.arrival_time)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Summary Grid */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Fare per seat
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-primary">
                {formatIDR(trip.price)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Seat availability
              </p>
              <div className="mt-1.5 flex items-center gap-2 text-slate-900">
                <Users className="h-4 w-4 text-slate-500" />
                <span className="font-mono text-xl font-semibold">
                  {trip.available_seats}
                </span>
                <span className="text-sm text-slate-600">
                  {trip.available_seats === 1 ? 'seat remaining' : 'seats remaining'}
                </span>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-400">
            Schedule published on {formatDateTime(trip.created_at)}.
          </p>
        </div>
      </article>

      {guestBooking && guestBooking.trip_id === trip.id ? (
        <div className="space-y-4">
          <Alert tone="success">
            Booking confirmed! Save your booking code{' '}
            <span className="font-mono font-semibold">
              {guestBooking.booking_code}
            </span>{' '}
            and a passenger&apos;s last name to look it up anytime on{' '}
            <Link
              to={`/bookings/lookup?code=${encodeURIComponent(guestBooking.booking_code)}`}
              className="font-semibold underline"
            >
              Find Booking
            </Link>
            .
          </Alert>
          <BookingSummaryCard booking={guestBooking} />
          <div className="flex justify-end">
            <Button variant="outline" onClick={() => setGuestBooking(null)}>
              Book more seats
            </Button>
          </div>
        </div>
      ) : (
        <BookingForm trip={trip} onSuccess={handleBookingSuccess} />
      )}
    </div>
  )
}
