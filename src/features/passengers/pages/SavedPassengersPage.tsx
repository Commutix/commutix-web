import { useState } from 'react'
import { Plus, RefreshCw, Users } from 'lucide-react'
import { Alert, Button, EmptyState, Spinner } from '../../../shared/components'
import { PassengerCard } from '../components/PassengerCard'
import { PassengerFormModal } from '../components/PassengerFormModal'
import {
  useCreatePassenger,
  useDeletePassenger,
  usePassengers,
  useUpdatePassenger,
} from '../hooks/usePassengers'
import type { Passenger, PassengerCreatePayload } from '../types'

export function SavedPassengersPage() {
  const {
    data: passengers,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = usePassengers()
  const createPassenger = useCreatePassenger()
  const updatePassenger = useUpdatePassenger()
  const deletePassenger = useDeletePassenger()

  const [modalOpen, setModalOpen] = useState(false)
  const [editingPassenger, setEditingPassenger] = useState<Passenger | null>(
    null,
  )
  const [actionError, setActionError] = useState<string | null>(null)
  const [deletingPassengerId, setDeletingPassengerId] = useState<number | null>(
    null,
  )

  function openCreateModal() {
    setActionError(null)
    setEditingPassenger(null)
    setModalOpen(true)
  }

  function openEditModal(passenger: Passenger) {
    setActionError(null)
    setEditingPassenger(passenger)
    setModalOpen(true)
  }

  function closeModal() {
    setModalOpen(false)
    setEditingPassenger(null)
  }

  async function handleSave(payload: PassengerCreatePayload) {
    if (editingPassenger) {
      await updatePassenger.mutateAsync({
        passengerId: editingPassenger.id,
        payload,
      })
    } else {
      await createPassenger.mutateAsync(payload)
    }
  }

  async function handleDelete(passengerId: number) {
    setActionError(null)
    setDeletingPassengerId(passengerId)
    try {
      await deletePassenger.mutateAsync(passengerId)
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Failed to delete saved passenger.',
      )
    } finally {
      setDeletingPassengerId(null)
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Saved Passengers
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Keep frequent traveler details ready for faster booking checkout.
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
            Add Passenger
          </Button>
        </div>
      </div>

      {actionError && <Alert>{actionError}</Alert>}

      {isLoading ? (
        <div className="rounded-2xl border border-slate-200 bg-surface py-16">
          <Spinner label="Loading saved passengers..." />
        </div>
      ) : isError ? (
        <EmptyState
          icon={<Users className="h-6 w-6 text-danger" />}
          title="Could not load saved passengers"
          description={
            error instanceof Error
              ? error.message
              : 'Please make sure the backend is running.'
          }
          action={<Button onClick={() => refetch()}>Retry</Button>}
        />
      ) : !passengers || passengers.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6 text-slate-400" />}
          title="No saved passengers yet"
          description="Add a passenger profile now or check 'Save this passenger' during booking checkout."
          action={
            <Button onClick={openCreateModal}>
              <Plus className="h-4 w-4" />
              Add Passenger
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {passengers.map((passenger) => (
            <PassengerCard
              key={passenger.id}
              passenger={passenger}
              isDeleting={deletingPassengerId === passenger.id}
              onEdit={openEditModal}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {modalOpen && (
        <PassengerFormModal
          initialPassenger={editingPassenger}
          isSubmitting={createPassenger.isPending || updatePassenger.isPending}
          onClose={closeModal}
          onSubmit={handleSave}
        />
      )}
    </div>
  )
}
