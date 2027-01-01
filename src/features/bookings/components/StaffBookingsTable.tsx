import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react'
import { Button } from '../../../shared/components'
import { formatDateTime, formatIDR } from '../../../shared/utils/format'
import type { Booking, StaffUpdatablePaymentStatus } from '../types'
import { PaymentStatusBadge } from './PaymentStatusBadge'

interface StaffBookingsTableProps {
  bookings: Booking[]
  updatingBookingId: number | null
  onUpdateStatus: (
    bookingId: number,
    status: StaffUpdatablePaymentStatus,
  ) => Promise<void>
}

interface ConfirmAction {
  bookingId: number
  status: StaffUpdatablePaymentStatus
}

export function StaffBookingsTable({
  bookings,
  updatingBookingId,
  onUpdateStatus,
}: StaffBookingsTableProps) {
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null)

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
              const isConfirming = confirmAction?.bookingId === booking.id
              const isUpdating = updatingBookingId === booking.id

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
                    ) : isConfirming && confirmAction ? (
                      <div className="inline-flex items-center gap-2">
                        <span className="text-xs text-slate-500">
                          {confirmAction.status === 'success'
                            ? 'Mark paid?'
                            : 'Mark failed?'}
                        </span>
                        <Button
                          size="sm"
                          variant={
                            confirmAction.status === 'success'
                              ? 'secondary'
                              : 'danger'
                          }
                          disabled={isUpdating}
                          onClick={async () => {
                            try {
                              await onUpdateStatus(
                                booking.id,
                                confirmAction.status,
                              )
                            } finally {
                              setConfirmAction(null)
                            }
                          }}
                        >
                          {isUpdating ? 'Saving...' : 'Confirm'}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isUpdating}
                          onClick={() => setConfirmAction(null)}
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
                          disabled={isUpdating}
                          onClick={() =>
                            setConfirmAction({
                              bookingId: booking.id,
                              status: 'success',
                            })
                          }
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Mark paid
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-danger hover:bg-danger-light hover:text-danger"
                          disabled={isUpdating}
                          onClick={() =>
                            setConfirmAction({
                              bookingId: booking.id,
                              status: 'failed',
                            })
                          }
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
