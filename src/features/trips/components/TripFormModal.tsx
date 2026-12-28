import { useState, type FormEvent } from 'react'
import { AlertCircle, X } from 'lucide-react'
import { ApiError } from '../../../shared/api/errors'
import { Button, Input } from '../../../shared/components'
import { toDateTimeLocalValue } from '../../../shared/utils/format'
import type { Trip, TripCreatePayload } from '../types'

interface TripFormModalProps {
  initialTrip?: Trip | null
  isSubmitting: boolean
  onClose: () => void
  onSubmit: (payload: TripCreatePayload) => Promise<void>
}

export function TripFormModal({
  initialTrip,
  isSubmitting,
  onClose,
  onSubmit,
}: TripFormModalProps) {
  const isEditing = Boolean(initialTrip)

  const [origin, setOrigin] = useState(initialTrip?.origin ?? '')
  const [destination, setDestination] = useState(initialTrip?.destination ?? '')
  const [departureTime, setDepartureTime] = useState(
    initialTrip ? toDateTimeLocalValue(initialTrip.departure_time) : '',
  )
  const [arrivalTime, setArrivalTime] = useState(
    initialTrip ? toDateTimeLocalValue(initialTrip.arrival_time) : '',
  )
  const [price, setPrice] = useState(
    initialTrip ? String(Number(initialTrip.price)) : '',
  )
  const [availableSeats, setAvailableSeats] = useState(
    initialTrip ? String(initialTrip.available_seats) : '',
  )
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!origin.trim() || !destination.trim() || !departureTime || !arrivalTime) {
      setError('Please complete all required fields.')
      return
    }

    const departure = new Date(departureTime)
    const arrival = new Date(arrivalTime)
    if (Number.isNaN(departure.getTime()) || Number.isNaN(arrival.getTime())) {
      setError('Please provide valid departure and arrival dates.')
      return
    }
    if (arrival <= departure) {
      setError('Arrival time must be after departure time.')
      return
    }

    const numericPrice = Number(price)
    const numericSeats = Number(availableSeats)

    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      setError('Price must be 0 or greater.')
      return
    }
    if (!Number.isInteger(numericSeats) || numericSeats < 0) {
      setError('Available seats must be a non-negative whole number.')
      return
    }

    try {
      await onSubmit({
        origin: origin.trim(),
        destination: destination.trim(),
        departure_time: departure.toISOString(),
        arrival_time: arrival.toISOString(),
        price: numericPrice,
        available_seats: numericSeats,
      })
      onClose()
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not save the trip. Please try again.',
      )
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="trip-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-surface shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2
              id="trip-modal-title"
              className="text-lg font-semibold text-slate-900"
            >
              {isEditing ? 'Edit trip' : 'Create new trip'}
            </h2>
            <p className="text-xs text-slate-500">
              {isEditing
                ? `Updating trip #${initialTrip?.id}`
                : 'Add a new intercity route and schedule.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6" noValidate>
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-danger/20 bg-danger-light px-3.5 py-2.5 text-sm text-danger">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Origin"
              name="origin"
              placeholder="e.g. Jakarta"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              required
            />
            <Input
              label="Destination"
              name="destination"
              placeholder="e.g. Bandung"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Departure time"
              name="departure_time"
              type="datetime-local"
              value={departureTime}
              onChange={(e) => setDepartureTime(e.target.value)}
              required
            />
            <Input
              label="Arrival time"
              name="arrival_time"
              type="datetime-local"
              value={arrivalTime}
              onChange={(e) => setArrivalTime(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Price (IDR)"
              name="price"
              type="number"
              min="0"
              step="1000"
              placeholder="150000"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
            <Input
              label="Available seats"
              name="available_seats"
              type="number"
              min="0"
              step="1"
              placeholder="40"
              value={availableSeats}
              onChange={(e) => setAvailableSeats(e.target.value)}
              required
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? 'Saving...'
                : isEditing
                  ? 'Save changes'
                  : 'Create trip'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
