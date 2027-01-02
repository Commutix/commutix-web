import { useEffect, useRef, useState } from 'react'
import {
  Link,
  useLocation,
  useParams,
  useSearchParams,
} from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Ban,
  CreditCard,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import {
  Alert,
  Button,
  EmptyState,
  Spinner,
  type AlertTone,
} from '../../../shared/components'
import { useAuth } from '../../auth'
import { BookingSummaryCard } from '../components/BookingSummaryCard'
import {
  useCancelBooking,
  useCheckoutUrl,
  useMyBooking,
  useUpdatePaymentStatus,
  useVerifyPayment,
  useVerifySession,
} from '../hooks/useBookings'

interface StatusBanner {
  tone: AlertTone
  message: string
}

export function BookingDetailPage() {
  const { id } = useParams<{ id: string }>()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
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
  const verifySession = useVerifySession()
  const { mutateAsync: verifySessionAsync } = verifySession
  const checkoutUrl = useCheckoutUrl()
  const verifyPayment = useVerifyPayment()
  const updatePaymentStatus = useUpdatePaymentStatus()
  const cancelBooking = useCancelBooking()

  const [confirmCancel, setConfirmCancel] = useState(false)
  const [confirmFailed, setConfirmFailed] = useState(false)
  const [banner, setBanner] = useState<StatusBanner | null>(null)
  const handledSessionRef = useRef<string | null>(null)

  const returnSessionId = searchParams.get('session_id')
  const returnCancelled = searchParams.get('payment') === 'cancelled'

  useEffect(() => {
    if (!returnSessionId) return
    const key = `${returnSessionId}:${returnCancelled}`
    if (handledSessionRef.current === key) return
    handledSessionRef.current = key

    verifySessionAsync({ session_id: returnSessionId, cancel: returnCancelled })
      .then((result) => {
        setBanner({
          tone: result.verified
            ? 'success'
            : result.payment_status === 'failed'
              ? 'error'
              : 'warning',
          message: result.message,
        })
      })
      .catch((err) => {
        setBanner({
          tone: 'error',
          message:
            err instanceof Error
              ? err.message
              : 'Could not verify payment status.',
        })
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
        refetch()
      })
  }, [returnSessionId, returnCancelled, verifySessionAsync, setSearchParams, refetch])

  const backPath = isStaff ? '/staff/bookings' : '/bookings'
  const backLabel = isStaff ? 'Back to bookings' : 'Back to my bookings'
  const listLabel = isStaff ? 'Bookings' : 'My Bookings'

  async function handleContinuePayment() {
    setBanner(null)
    try {
      const { checkout_url } = await checkoutUrl.mutateAsync(bookingId)
      window.location.assign(checkout_url)
    } catch (err) {
      setBanner({
        tone: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Failed to open payment page.',
      })
    }
  }

  async function handleVerifyPayment() {
    setBanner(null)
    try {
      const result = await verifyPayment.mutateAsync(bookingId)
      setBanner({
        tone: result.verified
          ? 'success'
          : result.payment_status === 'failed'
            ? 'error'
            : 'warning',
        message: result.message,
      })
    } catch (err) {
      setBanner({
        tone: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Failed to verify booking payment.',
      })
    }
  }

  async function handleMarkFailed() {
    setBanner(null)
    try {
      await updatePaymentStatus.mutateAsync({
        bookingId,
        payload: { payment_status: 'failed' },
      })
      setBanner({
        tone: 'info',
        message: 'Booking marked as failed and seats were released.',
      })
    } catch (err) {
      setBanner({
        tone: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Failed to mark booking as failed.',
      })
    } finally {
      setConfirmFailed(false)
    }
  }

  async function handleCancelBooking() {
    setBanner(null)
    try {
      await cancelBooking.mutateAsync(bookingId)
    } catch (err) {
      setBanner({
        tone: 'error',
        message:
          err instanceof Error ? err.message : 'Failed to cancel booking.',
      })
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
  const isBusy =
    checkoutUrl.isPending ||
    verifyPayment.isPending ||
    verifySession.isPending ||
    updatePaymentStatus.isPending ||
    cancelBooking.isPending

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
          {booking.payment_status === 'success' && !booking.payment_verified_at
            ? ' Payment was recorded by staff.'
            : isPending
              ? ' Payment status is currently pending.'
              : ''}
        </Alert>
      )}

      {verifySession.isPending && (
        <Alert tone="info">Verifying payment status with Stripe...</Alert>
      )}

      {banner && <Alert tone={banner.tone}>{banner.message}</Alert>}

      <BookingSummaryCard booking={booking} />

      {isPending && (
        <div className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm sm:px-6">
          {isStaff ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Payment verification
                </p>
                <p className="text-xs text-slate-500">
                  Verify payment status directly against Stripe. Marking failed
                  expires any open session and restores seats.
                </p>
              </div>
              {confirmFailed ? (
                <div className="flex flex-col gap-2 sm:items-end">
                  <p className="text-xs font-medium text-slate-600">
                    Mark failed and release seats?
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={isBusy}
                      onClick={handleMarkFailed}
                    >
                      {updatePaymentStatus.isPending ? 'Saving...' : 'Confirm'}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isBusy}
                      onClick={() => setConfirmFailed(false)}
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
                    disabled={isBusy || !booking.stripe_session_id}
                    title={
                      !booking.stripe_session_id
                        ? 'No checkout session linked to this booking'
                        : undefined
                    }
                    onClick={handleVerifyPayment}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    {verifyPayment.isPending ? 'Verifying...' : 'Verify payment'}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isBusy}
                    className="border-danger/30 text-danger hover:bg-danger-light hover:text-danger"
                    onClick={() => setConfirmFailed(true)}
                  >
                    <XCircle className="h-4 w-4" />
                    Mark failed
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Awaiting payment confirmation
                </p>
                <p className="text-xs text-slate-500">
                  Complete your payment, verify its status, or cancel this
                  pending booking to release reserved seats.
                </p>
              </div>
              {confirmCancel ? (
                <div className="flex flex-col items-end gap-2">
                  <p className="text-xs font-medium text-slate-600">
                    Cancel this booking and release its{' '}
                    {booking.seats_booked === 1 ? 'seat' : 'seats'}?
                  </p>
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={isBusy}
                      onClick={handleCancelBooking}
                    >
                      {cancelBooking.isPending
                        ? 'Cancelling...'
                        : 'Confirm cancel'}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isBusy}
                      onClick={() => setConfirmCancel(false)}
                    >
                      Keep booking
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-end gap-2">
                  {booking.stripe_session_id && (
                    <>
                      <Button
                        size="sm"
                        disabled={isBusy}
                        onClick={handleContinuePayment}
                      >
                        <CreditCard className="h-4 w-4" />
                        {checkoutUrl.isPending
                          ? 'Opening payment...'
                          : 'Pay now'}
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={isBusy}
                        onClick={handleVerifyPayment}
                      >
                        <ShieldCheck className="h-4 w-4" />
                        {verifyPayment.isPending
                          ? 'Verifying...'
                          : 'Verify payment'}
                      </Button>
                    </>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isBusy}
                    className="border-danger/30 text-danger hover:bg-danger-light hover:text-danger"
                    onClick={() => setConfirmCancel(true)}
                  >
                    <Ban className="h-4 w-4" />
                    Cancel booking
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
