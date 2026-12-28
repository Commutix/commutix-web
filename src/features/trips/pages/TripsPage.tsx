import { useMemo, useState } from 'react'
import { AlertCircle, BusFront, RefreshCw } from 'lucide-react'
import { Button, EmptyState, Spinner } from '../../../shared/components'
import { toLocalDateKey } from '../../../shared/utils/format'
import { TripCard } from '../components/TripCard'
import { TripSearchBar } from '../components/TripSearchBar'
import { useTrips } from '../hooks/useTrips'
import type { TripFilters } from '../types'

const EMPTY_FILTERS: TripFilters = {
  origin: '',
  destination: '',
  date: '',
}

export function TripsPage() {
  const { data: trips, isLoading, isError, error, refetch, isFetching } = useTrips()
  const [filters, setFilters] = useState<TripFilters>(EMPTY_FILTERS)

  const hasActiveFilters = Boolean(
    filters.origin.trim() || filters.destination.trim() || filters.date,
  )

  const filteredTrips = useMemo(() => {
    if (!trips) return []
    const originQuery = filters.origin.trim().toLowerCase()
    const destinationQuery = filters.destination.trim().toLowerCase()

    return trips.filter((trip) => {
      if (originQuery && !trip.origin.toLowerCase().includes(originQuery)) {
        return false
      }
      if (
        destinationQuery &&
        !trip.destination.toLowerCase().includes(destinationQuery)
      ) {
        return false
      }
      if (filters.date && toLocalDateKey(trip.departure_time) !== filters.date) {
        return false
      }
      return true
    })
  }, [trips, filters])

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-primary px-6 py-8 text-white shadow-sm sm:px-8 sm:py-10">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
            Intercity Travel Schedules
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Find your next trip with clear schedules and live seat availability.
          </h1>
          <p className="text-sm text-blue-100 sm:text-base">
            Browse available routes, compare fares in IDR, and check remaining
            seats at a glance.
          </p>
        </div>
      </section>

      <TripSearchBar
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(EMPTY_FILTERS)}
        hasActiveFilters={hasActiveFilters}
      />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-700">
            {isLoading
              ? 'Loading trips...'
              : `${filteredTrips.length} trip${filteredTrips.length === 1 ? '' : 's'} available`}
          </h2>
          {!isLoading && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`}
              />
              Refresh
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="rounded-2xl border border-slate-200 bg-surface py-16">
            <Spinner label="Fetching upcoming trips..." />
          </div>
        ) : isError ? (
          <EmptyState
            icon={<AlertCircle className="h-6 w-6 text-danger" />}
            title="Could not load trips"
            description={
              error instanceof Error
                ? error.message
                : 'Make sure the Commutix backend is running and try again.'
            }
            action={<Button onClick={() => refetch()}>Try again</Button>}
          />
        ) : filteredTrips.length === 0 ? (
          <EmptyState
            icon={<BusFront className="h-6 w-6 text-slate-400" />}
            title={
              hasActiveFilters
                ? 'No trips match your filters'
                : 'No trips scheduled yet'
            }
            description={
              hasActiveFilters
                ? 'Try clearing your search terms or picking a different departure date.'
                : 'Check back later once staff publish new intercity routes.'
            }
            action={
              hasActiveFilters ? (
                <Button
                  variant="outline"
                  onClick={() => setFilters(EMPTY_FILTERS)}
                >
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {filteredTrips.map((trip) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
