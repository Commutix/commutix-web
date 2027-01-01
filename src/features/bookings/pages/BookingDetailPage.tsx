import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Ban,
  CheckCircle2,
  XCircle,
} from 'lucide-react'
import { Alert, Button, EmptyState, Spinner } from '../../../shared/components'
import { useAuth } from '../../auth'
import { BookingSummaryCard } from '../components/BookingSummaryCard'
import {
  useCancelBooking,
  useMyBooking,
  useUpdatePaymentStatus,
} from '../hooks/useBookings'
import type { StaffUpdatablePaymentStatus } from '../types'

export function BookingDetailPage() {
  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const { isStaff } = useAuth()
  const state = location.state as { created?: boolean } | null
  const bookingId = Number(id)

  const {
    data: booking,
    isLoading,
    isError,
    error,
    refetch,
  } = useMyBooking(bookingId)
  const updatePaymentStatus = useUpdatePaymentStatus()
  const cancelBooking = useCancelBooking()

  const [confirmCancel, setConfirmCancel] = useState(false)
  const [confirmStatus, setConfirmStatus] =
    useState<StaffUpdatablePaymentStatus | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const backPath = isStaff ? '/staff/bookings' : '/bookings'
  const backLabel = isStaff ? 'Back to bookings' : 'Back to my bookings'
  const listLabel = isStaff ? 'Bookings' : 'My Bookings'

  async function handleStaffStatusUpdate(status: StaffUpdatablePaymentStatus) {
    setActionError(null)
    try {
      await updatePaymentStatus.mutateAsync({
        bookingId,
        payload: { payment_status: status },
      })
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Failed to update booking payment status.',
      )
    } finally {
      setConfirmStatus(null)
    }
  }

  async function handleCancelBooking() {
    setActionError(null)
    try {
      await cancelBooking.mutateAsync(bookingId)
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to cancel booking.',
      )
    } finally {
      setConfirmCancel(false)
    }
  }

  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    return (
      <div className="mx-auto max-w-xl py-12">
        <EmptyState
          icon={<AlertCircle className="h-6 w-6 text-danger" />}
          title="Invalid booking ID"
          description="The booking link you opened is not valid."
          action={
            <Link to={backPath}>
              <Button variant="outline">Back to {listLabel}</Button>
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
              <Link to={backPath}>
                <Button>{listLabel}</Button>
              </Link>
            </div>
          }
        />
      </div>
    )
  }

  const isPending = booking.payment_status === 'pending'

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to={backPath}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          {backLabel}
        </Link>
      </div>

      {state?.created && (
        <Alert tone="success">
          Booking confirmed! Save your booking code{' '}
          <span className="font-mono font-semibold">{booking.booking_code}</span>{' '}
          for reference.
          {isPending ? ' Payment status is currently pending.' : ''}
        </Alert>
      )}

      {actionError && <Alert>{actionError}</Alert>}

      <BookingSummaryCard booking={booking} />

      {isPending && (
        <div className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm sm:px-6">
          {isStaff ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Update payment status
                </p>
                <p className="text-xs text-slate-500">
                  Marking a booking as failed restores its seats to the trip.
                </p>
              </div>
              {confirmStatus ? (
                <div className="flex flex-col gap-2 sm:items-end">
                  <p className="text-xs font-medium text-slate-600">
                    {confirmStatus === 'success'
                      ? 'Confirm payment received?'
                      : 'Mark failed and release seats?'}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant={
                        confirmStatus === 'success' ? 'secondary' : 'danger'
                      }
                      disabled={updatePaymentStatus.isPending}
                      onClick={() => handleStaffStatusUpdate(confirmStatus)}
                    >
                      {updatePaymentStatus.isPending ? 'Saving...' : 'Confirm'}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={updatePaymentStatus.isPending}
                      onClick={() => setConfirmStatus(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setConfirmStatus('success')}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Mark paid
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-danger/30 text-danger hover:bg-danger-light hover:text-danger"
                    onClick={() => setConfirmStatus('failed')}
                  >
                    <XCircle className="h-4 w-4" />
                    Mark failed
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Need to cancel?
                </p>
                <p className="text-xs text-slate-500">
                  Pending bookings can be cancelled to release reserved seats.
                </p>
              </div>
              {confirmCancel ? (
                <div className="flex flex-col gap-2 sm:items-end">
                  <p className="text-xs font-medium text-slate-600">
                    Cancel this booking and release its{' '}
                    {booking.seats_booked === 1 ? 'seat' : 'seats'}?
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={cancelBooking.isPending}
                      onClick={handleCancelBooking}
                    >
                      {cancelBooking.isPending
                        ? 'Cancelling...'
                        : 'Confirm cancel'}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={cancelBooking.isPending}
                      onClick={() => setConfirmCancel(false)}
                    >
                      Keep booking
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  className="border-danger/30 text-danger hover:bg-danger-light hover:text-danger"
                  onClick={() => setConfirmCancel(true)}
                >
                  <Ban className="h-4 w-4" />
                  Cancel booking
                </Button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
