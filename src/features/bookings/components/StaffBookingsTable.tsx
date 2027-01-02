import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ShieldCheck, XCircle } from 'lucide-react'
import { Button } from '../../../shared/components'
import { formatDateTime, formatIDR } from '../../../shared/utils/format'
import type { Booking } from '../types'
import { PaymentStatusBadge } from './PaymentStatusBadge'

interface StaffBookingsTableProps {
  bookings: Booking[]
  updatingBookingId: number | null
  verifyingBookingId: number | null
  onVerifyPayment: (bookingId: number) => Promise<void>
  onMarkFailed: (bookingId: number) => Promise<void>
}

export function StaffBookingsTable({
  bookings,
  updatingBookingId,
  verifyingBookingId,
  onVerifyPayment,
  onMarkFailed,
}: StaffBookingsTableProps) {
  const [confirmFailBookingId, setConfirmFailBookingId] = useState<
    number | null
  >(null)

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-surface shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Booking</th>
              <th className="px-5 py-3.5">Route</th>
              <th className="px-5 py-3.5">Passenger</th>
              <th className="px-5 py-3.5 text-right">Seats / Total</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bookings.map((booking) => {
              const leadPassenger = booking.passengers[0]
              const extraCount = Math.max(0, booking.passengers.length - 1)
              const isPending = booking.payment_status === 'pending'
              const isConfirmingFail = confirmFailBookingId === booking.id
              const isUpdating = updatingBookingId === booking.id
              const isVerifying = verifyingBookingId === booking.id
              const isBusy = isUpdating || isVerifying

              return (
                <tr key={booking.id} className="hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-5 py-4">
                    <Link
                      to={`/bookings/${booking.id}`}
                      className="font-mono font-semibold text-primary hover:underline"
                    >
                      {booking.booking_code}
                    </Link>
                    {booking.user_id === null && (
                      <p className="mt-0.5 text-xs text-slate-500">Guest</p>
                    )}
                    <p className="mt-0.5 text-xs text-slate-400">
                      {formatDateTime(booking.created_at)}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="inline-flex items-center gap-1.5 font-medium text-slate-900">
                      <span>{booking.trip.origin}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                      <span>{booking.trip.destination}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Trip #{booking.trip_id} ·{' '}
                      {formatDateTime(booking.trip.departure_time)}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <p className="font-medium text-slate-900">
                      {leadPassenger?.full_name ?? '—'}
                      {extraCount > 0 ? ` +${extraCount} more` : ''}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {leadPassenger?.phone ?? '—'}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    <p className="font-mono font-semibold text-slate-900">
                      {formatIDR(booking.total_price)}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {booking.seats_booked}{' '}
                      {booking.seats_booked === 1 ? 'seat' : 'seats'}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <PaymentStatusBadge status={booking.payment_status} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    {!isPending ? (
                      <span className="text-xs text-slate-400">—</span>
                    ) : isConfirmingFail ? (
                      <div className="inline-flex items-center gap-2">
                        <span className="text-xs text-slate-500">
                          Mark failed?
                        </span>
                        <Button
                          size="sm"
                          variant="danger"
                          disabled={isBusy}
                          onClick={async () => {
                            try {
                              await onMarkFailed(booking.id)
                            } finally {
                              setConfirmFailBookingId(null)
                            }
                          }}
                        >
                          {isUpdating ? 'Saving...' : 'Confirm'}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() => setConfirmFailBookingId(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-secondary/30 text-secondary hover:bg-secondary-light hover:text-secondary"
                          disabled={isBusy || !booking.stripe_session_id}
                          title={
                            !booking.stripe_session_id
                              ? 'No checkout session linked'
                              : undefined
                          }
                          onClick={() => onVerifyPayment(booking.id)}
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          {isVerifying ? 'Verifying...' : 'Verify payment'}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-danger hover:bg-danger-light hover:text-danger"
                          disabled={isBusy}
                          onClick={() => setConfirmFailBookingId(booking.id)}
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Mark failed
                        </Button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
