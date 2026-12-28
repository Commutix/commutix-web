import { useMemo, useState } from 'react'
import { AlertCircle, BusFront, Plus, RefreshCw } from 'lucide-react'
import { Button, EmptyState, Spinner } from '../../../shared/components'
import { StaffTripTable } from '../components/StaffTripTable'
import { TripFormModal } from '../components/TripFormModal'
import {
  useCreateTrip,
  useDeleteTrip,
  useTrips,
  useUpdateTrip,
} from '../hooks/useTrips'
import type { Trip, TripCreatePayload } from '../types'

export function StaffTripsPage() {
  const { data: trips, isLoading, isError, error, refetch, isFetching } = useTrips()
  const createTrip = useCreateTrip()
  const updateTrip = useUpdateTrip()
  const deleteTrip = useDeleteTrip()

  const [modalOpen, setModalOpen] = useState(false)
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [deletingTripId, setDeletingTripId] = useState<number | null>(null)

  const totalSeats = useMemo(
    () => (trips ?? []).reduce((sum, trip) => sum + trip.available_seats, 0),
    [trips],
  )

  function openCreateModal() {
    setActionError(null)
    setEditingTrip(null)
    setModalOpen(true)
  }

  function openEditModal(trip: Trip) {
    setActionError(null)
    setEditingTrip(trip)
    setModalOpen(true)
  }

  function closeModal() {
    setModalOpen(false)
    setEditingTrip(null)
  }

  async function handleSave(payload: TripCreatePayload) {
    if (editingTrip) {
      await updateTrip.mutateAsync({ tripId: editingTrip.id, payload })
    } else {
      await createTrip.mutateAsync(payload)
    }
  }

  async function handleDelete(tripId: number) {
    setActionError(null)
    setDeletingTripId(tripId)
    try {
      await deleteTrip.mutateAsync(tripId)
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to delete trip.',
      )
    } finally {
      setDeletingTripId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Manage Trips
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, update, and remove intercity routes visible to travelers.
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
          <Button onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            New Trip
          </Button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Scheduled trips
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900">
            {trips?.length ?? 0}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Total available seats
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-secondary">
            {totalSeats}
          </p>
        </div>
      </div>

      {actionError && (
        <div className="flex items-start gap-2 rounded-lg border border-danger/20 bg-danger-light px-4 py-3 text-sm text-danger">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-surface py-16">
          <Spinner label="Loading trips..." />
        </div>
      ) : isError ? (
        <EmptyState
          icon={<AlertCircle className="h-6 w-6 text-danger" />}
          title="Could not load trips"
          description={
            error instanceof Error
              ? error.message
              : 'Please make sure the backend is running.'
          }
          action={<Button onClick={() => refetch()}>Retry</Button>}
        />
      ) : !trips || trips.length === 0 ? (
        <EmptyState
          icon={<BusFront className="h-6 w-6 text-slate-400" />}
          title="No trips yet"
          description="Create your first trip so travelers can view its schedule and seat availability."
          action={
            <Button onClick={openCreateModal}>
              <Plus className="h-4 w-4" />
              New Trip
            </Button>
          }
        />
      ) : (
        <StaffTripTable
          trips={trips}
          deletingTripId={deletingTripId}
          onEdit={openEditModal}
          onDelete={handleDelete}
        />
      )}

      {modalOpen && (
        <TripFormModal
          initialTrip={editingTrip}
          isSubmitting={createTrip.isPending || updateTrip.isPending}
          onClose={closeModal}
          onSubmit={handleSave}
        />
      )}
    </div>
  )
}
