import { Link } from 'react-router-dom'
import { ArrowRight, User, Users } from 'lucide-react'
import { formatDate, formatIDR, formatTime } from '../../../shared/utils/format'
import type { Booking } from '../types'
import { PaymentStatusBadge } from './PaymentStatusBadge'

interface BookingCardProps {
  booking: Booking
}

export function BookingCard({ booking }: BookingCardProps) {
  const leadPassenger = booking.passengers[0]
  const extraPassengerCount = Math.max(0, booking.passengers.length - 1)

  return (
    <Link
      to={`/bookings/${booking.id}`}
      className="group block rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm transition-all hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold text-primary">
              {booking.booking_code}
            </span>
            <PaymentStatusBadge status={booking.payment_status} />
            <span className="font-mono text-xs font-medium text-slate-600">
              Trip #{booking.trip_id}
            </span>
            <span className="text-xs text-slate-500">
              {formatDate(booking.trip.departure_time)}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="min-w-0">
              <p className="font-mono text-base font-semibold leading-none text-slate-900">
                {formatTime(booking.trip.departure_time)}
              </p>
              <p className="mt-1 truncate text-sm font-medium text-slate-700">
                {booking.trip.origin}
              </p>
            </div>
            <div className="flex flex-1 items-center gap-2 px-1">
              <div className="h-px flex-1 bg-slate-200 transition-colors group-hover:bg-primary/40" />
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-primary" />
            </div>
            <div className="min-w-0 text-right">
              <p className="font-mono text-base font-semibold leading-none text-slate-900">
                {formatTime(booking.trip.arrival_time)}
              </p>
              <p className="mt-1 truncate text-sm font-medium text-slate-700">
                {booking.trip.destination}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1">
              <User className="h-3.5 w-3.5" />
              {leadPassenger?.full_name ?? '—'}
              {extraPassengerCount > 0 ? ` +${extraPassengerCount} more` : ''}
            </span>
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              {booking.seats_booked} {booking.seats_booked === 1 ? 'seat' : 'seats'}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-3 sm:min-w-[165px] sm:flex-col sm:items-end sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
          <p className="text-xs text-slate-500">Total fare</p>
          <p className="font-mono text-lg font-bold tracking-tight text-primary">
            {formatIDR(booking.total_price)}
          </p>
        </div>
      </div>
    </Link>
  )
}
