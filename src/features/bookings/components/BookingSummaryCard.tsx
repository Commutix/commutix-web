import { useState } from 'react'
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Copy,
  Mail,
  Phone,
  User,
  Users,
} from 'lucide-react'
import { Button } from '../../../shared/components'
import {
  formatDate,
  formatDateTime,
  formatDuration,
  formatIDR,
  formatTime,
} from '../../../shared/utils/format'
import type { Booking } from '../types'
import { PaymentStatusBadge } from './PaymentStatusBadge'

interface BookingSummaryCardProps {
  booking: Booking
}

export function BookingSummaryCard({ booking }: BookingSummaryCardProps) {
  const [copied, setCopied] = useState(false)
  const duration = formatDuration(
    booking.trip.departure_time,
    booking.trip.arrival_time,
  )

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(booking.booking_code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard may be unavailable in restricted contexts.
    }
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-surface shadow-sm">
      <div className="border-b border-slate-100 bg-slate-50/70 px-6 py-5 sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Booking Code
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="font-mono text-2xl font-bold tracking-tight text-slate-900">
                {booking.booking_code}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyCode}
                aria-label="Copy booking code"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-secondary" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </Button>
            </div>
          </div>
          <PaymentStatusBadge status={booking.payment_status} />
        </div>
      </div>

      <div className="space-y-6 p-6 sm:p-8">
        {/* Trip summary */}
        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Trip Details
          </h2>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(booking.trip.departure_time)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {duration}
              </span>
            </div>

            <div className="mt-3 flex items-center gap-4">
              <div className="min-w-0">
                <p className="font-mono text-lg font-semibold leading-none text-slate-900">
                  {formatTime(booking.trip.departure_time)}
                </p>
                <p className="mt-1 truncate text-sm font-medium text-slate-700">
                  {booking.trip.origin}
                </p>
              </div>
              <div className="flex flex-1 items-center gap-2 px-1">
                <div className="h-px flex-1 bg-slate-300" />
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
              </div>
              <div className="min-w-0 text-right">
                <p className="font-mono text-lg font-semibold leading-none text-slate-900">
                  {formatTime(booking.trip.arrival_time)}
                </p>
                <p className="mt-1 truncate text-sm font-medium text-slate-700">
                  {booking.trip.destination}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Passenger & Payment summary */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <section className="space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Passenger
            </h2>
            <div className="space-y-1.5 text-sm text-slate-700">
              <p className="inline-flex items-center gap-2 font-semibold text-slate-900">
                <User className="h-4 w-4 text-slate-400" />
                {booking.passenger_full_name}
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-slate-400" />
                {booking.passenger_phone}
              </p>
              {booking.passenger_email && (
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <span className="truncate">{booking.passenger_email}</span>
                </p>
              )}
            </div>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Fare Summary
            </h2>
            <dl className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-slate-600">
                <dt className="inline-flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-slate-400" />
                  Seats booked
                </dt>
                <dd className="font-mono font-medium text-slate-900">
                  {booking.seats_booked} × {formatIDR(booking.trip.price)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200 pt-2">
                <dt className="font-semibold text-slate-900">Total</dt>
                <dd className="font-mono text-xl font-bold text-primary">
                  {formatIDR(booking.total_price)}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <p className="text-xs text-slate-400">
          Booked on {formatDateTime(booking.created_at)}.
        </p>
      </div>
    </article>
  )
}
