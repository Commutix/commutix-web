import { useMemo, useState } from 'react'
import { AlertCircle, RefreshCw, Search, Ticket, X } from 'lucide-react'
import {
  Alert,
  Button,
  EmptyState,
  Spinner,
  type AlertTone,
} from '../../../shared/components'
import { StaffBookingsTable } from '../components/StaffBookingsTable'
import {
  useAllBookings,
  useUpdatePaymentStatus,
  useVerifyPayment,
} from '../hooks/useBookings'
import type { PaymentStatus } from '../types'

interface StatusBanner {
  tone: AlertTone
  message: string
}

type StatusFilter = 'all' | 'pending' | 'success' | 'failed' | 'cancelled'

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'success', label: 'Paid' },
  { value: 'failed', label: 'Failed' },
  { value: 'cancelled', label: 'Cancelled' },
]

function matchesSearch(
  query: string,
  booking: {
    booking_code: string
    trip: { origin: string; destination: string }
    passengers: { full_name: string; phone: string; email: string | null }[]
  },
): boolean {
  if (!query) return true
  if (booking.booking_code.toLowerCase().includes(query)) return true
  if (booking.trip.origin.toLowerCase().includes(query)) return true
  if (booking.trip.destination.toLowerCase().includes(query)) return true
  return booking.passengers.some(
    (p) =>
      p.full_name.toLowerCase().includes(query) ||
      p.phone.toLowerCase().includes(query) ||
      (p.email?.toLowerCase().includes(query) ?? false),
  )
}

export function StaffBookingsPage() {
  const {
    data: bookings,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useAllBookings()
  const updatePaymentStatus = useUpdatePaymentStatus()
  const verifyPayment = useVerifyPayment()

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [banner, setBanner] = useState<StatusBanner | null>(null)
  const [updatingBookingId, setUpdatingBookingId] = useState<number | null>(
    null,
  )
  const [verifyingBookingId, setVerifyingBookingId] = useState<number | null>(
    null,
  )

  const stats = useMemo(() => {
    const counts = { total: 0, pending: 0, success: 0, closed: 0 }
    for (const booking of bookings ?? []) {
      counts.total += 1
      const status = booking.payment_status.toLowerCase() as PaymentStatus
      if (status === 'pending') counts.pending += 1
      else if (status === 'success') counts.success += 1
      else if (status === 'failed' || status === 'cancelled') counts.closed += 1
    }
    return counts
  }, [bookings])

  const filteredBookings = useMemo(() => {
    if (!bookings) return []
    const normalizedQuery = searchQuery.trim().toLowerCase()
    return bookings.filter((booking) => {
      if (
        statusFilter !== 'all' &&
        booking.payment_status.toLowerCase() !== statusFilter
      ) {
        return false
      }
      return matchesSearch(normalizedQuery, booking)
    })
  }, [bookings, statusFilter, searchQuery])

  const hasActiveFilters = statusFilter !== 'all' || searchQuery.trim() !== ''

  async function handleVerifyPayment(bookingId: number) {
    setBanner(null)
    setVerifyingBookingId(bookingId)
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
    } finally {
      setVerifyingBookingId(null)
    }
  }

  async function handleMarkFailed(bookingId: number) {
    setBanner(null)
    setUpdatingBookingId(bookingId)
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
      setUpdatingBookingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Bookings
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review all customer and guest bookings and verify pending payments
            with Stripe.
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
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Total bookings
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900">
            {stats.total}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Pending payment
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-tertiary">
            {stats.pending}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Paid
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-secondary">
            {stats.success}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Failed / Cancelled
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-700">
            {stats.closed}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-surface p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_FILTERS.map((filter) => {
            const isActive = statusFilter === filter.value
            return (
              <button
                key={filter.value}
                type="button"
                onClick={() => setStatusFilter(filter.value)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {filter.label}
              </button>
            )
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search code, passenger, route..."
            aria-label="Search bookings"
            className="block w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {banner && <Alert tone={banner.tone}>{banner.message}</Alert>}

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-surface py-16">
          <Spinner label="Loading bookings..." />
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
          description="Customer and guest bookings will appear here once created."
        />
      ) : filteredBookings.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6 text-slate-400" />}
          title="No matching bookings"
          description="Try clearing your search term or selecting a different status filter."
          action={
            hasActiveFilters ? (
              <Button
                variant="outline"
                onClick={() => {
                  setStatusFilter('all')
                  setSearchQuery('')
                }}
              >
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <StaffBookingsTable
          bookings={filteredBookings}
          updatingBookingId={updatingBookingId}
          verifyingBookingId={verifyingBookingId}
          onVerifyPayment={handleVerifyPayment}
          onMarkFailed={handleMarkFailed}
        />
      )}
    </div>
  )
}
