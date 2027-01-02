import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button, Input, Spinner } from '../../../shared/components'
import { ApiError } from '../../../shared/api/errors'
import { formatIDR } from '../../../shared/utils/format'
import { useAuth } from '../../auth'
import { PassengerFields } from '../../passengers/components/PassengerFields'
import { usePassengers } from '../../passengers/hooks/usePassengers'
import {
  toPassengerPayload,
  validatePassengerValues,
} from '../../passengers/passengerForm'
import type {
  PassengerFieldErrors,
  PassengerFormValues,
} from '../../passengers/types'
import type { Trip } from '../../trips/types'
import { useCreateBooking } from '../hooks/useBookings'
import type { BookingCreateResponse, BookingPassengerInput } from '../types'

interface BookingFormProps {
  trip: Trip
  onSuccess: (booking: BookingCreateResponse) => void
}

interface SeatPassengerEntry {
  modeOverride: 'saved' | 'new' | null
  selectedSavedId: number | null
  values: PassengerFormValues
  savePassenger: boolean
  errors: PassengerFieldErrors
}

function createEmptySeatEntry(): SeatPassengerEntry {
  return {
    modeOverride: null,
    selectedSavedId: null,
    values: { full_name: '', phone: '', email: '' },
    savePassenger: false,
    errors: {},
  }
}

export function BookingForm({ trip, onSuccess }: BookingFormProps) {
  const { isAuthenticated, isStaff, isLoading: isAuthLoading } = useAuth()
  const canUseSavedPassengers = isAuthenticated && !isStaff
  const { data: savedPassengers = [], isLoading: loadingSaved } =
    usePassengers(canUseSavedPassengers)
  const createBooking = useCreateBooking()

  const [seatsInput, setSeatsInput] = useState(1)
  const [seatEntries, setSeatEntries] = useState<SeatPassengerEntry[]>(() => [
    createEmptySeatEntry(),
  ])
  const [error, setError] = useState<string | null>(null)

  const soldOut = trip.available_seats <= 0
  const maxSeats = Math.max(1, trip.available_seats)
  const seatsBooked = Math.min(Math.max(1, seatsInput), maxSeats)
  const totalPrice = Number(trip.price) * seatsBooked

  const hasSavedPassengers = canUseSavedPassengers && savedPassengers.length > 0

  function getSeatEntry(index: number): SeatPassengerEntry {
    return seatEntries[index] ?? createEmptySeatEntry()
  }

  function updateSeatEntry(
    index: number,
    updater: (current: SeatPassengerEntry) => SeatPassengerEntry,
  ) {
    setSeatEntries((prev) => {
      const next = [...prev]
      while (next.length <= index) {
        next.push(createEmptySeatEntry())
      }
      next[index] = updater(next[index])
      return next
    })
  }

  function getEffectiveMode(
    entry: SeatPassengerEntry,
    index: number,
  ): 'saved' | 'new' {
    if (!hasSavedPassengers) return 'new'
    if (entry.modeOverride === 'saved') return 'saved'
    if (entry.modeOverride === 'new') return 'new'
    return index < savedPassengers.length ? 'saved' : 'new'
  }

  function getEffectiveSavedId(
    entry: SeatPassengerEntry,
    index: number,
  ): number | null {
    if (savedPassengers.some((p) => p.id === entry.selectedSavedId)) {
      return entry.selectedSavedId
    }
    return savedPassengers[index]?.id ?? savedPassengers[0]?.id ?? null
  }

  const visibleEntries = Array.from({ length: seatsBooked }, (_, index) =>
    getSeatEntry(index),
  )
  const visibleModes = visibleEntries.map((entry, index) =>
    getEffectiveMode(entry, index),
  )
  const visibleSavedIds = visibleEntries.map((entry, index) =>
    visibleModes[index] === 'saved' ? getEffectiveSavedId(entry, index) : null,
  )

  function getUsedSavedIdsExcluding(seatIndex: number): Set<number> {
    const used = new Set<number>()
    for (let i = 0; i < visibleSavedIds.length; i++) {
      if (i !== seatIndex && visibleSavedIds[i] !== null) {
        used.add(visibleSavedIds[i]!)
      }
    }
    return used
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (soldOut) {
      setError('This trip is sold out.')
      return
    }
    if (!Number.isInteger(seatsBooked) || seatsBooked < 1) {
      setError('Please select at least 1 seat.')
      return
    }
    if (seatsBooked > trip.available_seats) {
      setError(`Only ${trip.available_seats} seat(s) remain for this trip.`)
      return
    }

    const nextErrors: PassengerFieldErrors[] = visibleEntries.map(() => ({}))
    const passengers: BookingPassengerInput[] = []
    const usedSavedIds = new Set<number>()
    let hasValidationError = false

    for (let index = 0; index < visibleEntries.length; index++) {
      const entry = visibleEntries[index]
      const mode = visibleModes[index]

      if (mode === 'saved') {
        const savedId = visibleSavedIds[index]
        if (savedId === null) {
          setError(`Please choose a saved passenger for Seat ${index + 1}.`)
          return
        }
        if (usedSavedIds.has(savedId)) {
          setError(
            'Each saved passenger can only be used for one seat per booking.',
          )
          return
        }
        usedSavedIds.add(savedId)
        passengers.push({
          saved_passenger_id: savedId,
          save_passenger: false,
        })
      } else {
        const validationErrors = validatePassengerValues(entry.values)
        if (Object.keys(validationErrors).length > 0) {
          nextErrors[index] = validationErrors
          hasValidationError = true
        } else {
          passengers.push({
            passenger: toPassengerPayload(entry.values),
            save_passenger: canUseSavedPassengers ? entry.savePassenger : false,
          })
        }
      }
    }

    setSeatEntries((prev) => {
      const next = [...prev]
      while (next.length < seatsBooked) {
        next.push(createEmptySeatEntry())
      }
      for (let index = 0; index < seatsBooked; index++) {
        next[index] = { ...next[index], errors: nextErrors[index] }
      }
      return next
    })

    if (hasValidationError) {
      return
    }

    try {
      const created = await createBooking.mutateAsync({
        trip_id: trip.id,
        seats_booked: seatsBooked,
        passengers,
      })
      onSuccess(created)
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not complete your booking. Please try again.',
      )
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-surface p-6 shadow-sm sm:p-8">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-slate-900">Book this trip</h2>
        <p className="mt-1 text-sm text-slate-500">
          {isStaff
            ? 'Create a booking on behalf of a customer — enter passenger details for each seat.'
            : isAuthenticated
              ? 'Choose a saved passenger or enter new passenger details for each seat.'
              : 'Complete your booking as a guest — enter passenger details for each seat.'}
        </p>
      </div>

      {soldOut ? (
        <Alert tone="warning">
          This trip has no remaining seats. Please choose another departure.
        </Alert>
      ) : isAuthLoading ? (
        <Spinner label="Checking your session..." className="py-6" />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {error && <Alert>{error}</Alert>}

          <div className="max-w-xs">
            <Input
              id="booking-seats"
              name="seats_booked"
              type="number"
              min={1}
              max={trip.available_seats}
              step={1}
              label="Number of seats"
              helperText={`${trip.available_seats} ${trip.available_seats === 1 ? 'seat' : 'seats'} available`}
              value={seatsBooked}
              disabled={createBooking.isPending}
              onChange={(e) => setSeatsInput(Number(e.target.value) || 1)}
              required
            />
          </div>

          {canUseSavedPassengers && loadingSaved ? (
            <Spinner label="Loading saved passengers..." className="py-4" />
          ) : (
            <div className="space-y-4">
              {visibleEntries.map((entry, index) => {
                const mode = visibleModes[index]
                const effectiveSavedId = visibleSavedIds[index]
                const usedByOtherSeats = getUsedSavedIdsExcluding(index)
                const nextAvailableSaved = savedPassengers.find(
                  (p) => !usedByOtherSeats.has(p.id),
                )
                const canSelectSaved =
                  mode === 'saved' || nextAvailableSaved !== undefined

                return (
                  <div
                    key={index}
                    className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/50 p-4"
                  >
                    {seatsBooked > 1 && (
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                        Seat {index + 1} Passenger
                      </h3>
                    )}

                    {hasSavedPassengers && (
                      <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
                        <button
                          type="button"
                          disabled={!canSelectSaved || createBooking.isPending}
                          title={
                            !canSelectSaved
                              ? 'All saved passengers are already assigned to other seats'
                              : undefined
                          }
                          onClick={() =>
                            updateSeatEntry(index, (current) => ({
                              ...current,
                              modeOverride: 'saved',
                              selectedSavedId:
                                current.selectedSavedId !== null &&
                                !usedByOtherSeats.has(current.selectedSavedId)
                                  ? current.selectedSavedId
                                  : (nextAvailableSaved?.id ?? null),
                              errors: {},
                            }))
                          }
                          className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                            mode === 'saved'
                              ? 'bg-primary text-white shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          Saved passenger
                        </button>
                        <button
                          type="button"
                          disabled={createBooking.isPending}
                          onClick={() =>
                            updateSeatEntry(index, (current) => ({
                              ...current,
                              modeOverride: 'new',
                              selectedSavedId: null,
                            }))
                          }
                          className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                            mode === 'new'
                              ? 'bg-primary text-white shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          New passenger
                        </button>
                      </div>
                    )}

                    {mode === 'saved' && hasSavedPassengers ? (
                      <div className="space-y-2">
                        <label
                          htmlFor={`saved-passenger-select-${index}`}
                          className="block text-sm font-medium text-slate-700"
                        >
                          Select passenger
                        </label>
                        <select
                          id={`saved-passenger-select-${index}`}
                          value={effectiveSavedId ?? ''}
                          disabled={createBooking.isPending}
                          onChange={(e) =>
                            updateSeatEntry(index, (current) => ({
                              ...current,
                              selectedSavedId: Number(e.target.value),
                            }))
                          }
                          className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:bg-slate-50 disabled:text-slate-500"
                        >
                          {savedPassengers.map((p) => {
                            const takenByOtherSeat = usedByOtherSeats.has(p.id)
                            return (
                              <option
                                key={p.id}
                                value={p.id}
                                disabled={takenByOtherSeat}
                              >
                                {p.full_name} — {p.phone}
                                {p.email ? ` (${p.email})` : ''}
                                {takenByOtherSeat ? ' (already selected)' : ''}
                              </option>
                            )
                          })}
                        </select>
                        {index === 0 && (
                          <p className="text-xs text-slate-500">
                            Manage your saved profiles in{' '}
                            <Link
                              to="/passengers"
                              className="font-medium text-primary hover:underline"
                            >
                              Saved Passengers
                            </Link>
                            .
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <PassengerFields
                          values={entry.values}
                          errors={entry.errors}
                          disabled={createBooking.isPending}
                          idPrefix={`booking-passenger-${index}`}
                          onChange={(values) =>
                            updateSeatEntry(index, (current) => ({
                              ...current,
                              values,
                            }))
                          }
                        />

                        {canUseSavedPassengers ? (
                          <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                            <input
                              type="checkbox"
                              checked={entry.savePassenger}
                              disabled={createBooking.isPending}
                              onChange={(e) =>
                                updateSeatEntry(index, (current) => ({
                                  ...current,
                                  savePassenger: e.target.checked,
                                }))
                              }
                              className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary/40"
                            />
                            <span>Save this passenger for future bookings</span>
                          </label>
                        ) : (
                          !isAuthenticated &&
                          index === 0 && (
                            <p className="text-xs text-slate-500">
                              Have an account?{' '}
                              <Link
                                to="/login"
                                state={{ from: `/trips/${trip.id}` }}
                                className="font-medium text-primary hover:underline"
                              >
                                Sign in
                              </Link>{' '}
                              to save passenger details and view your booking
                              history.
                            </p>
                          )
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          <div className="flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Total price
              </p>
              <p className="font-mono text-2xl font-bold text-primary">
                {formatIDR(totalPrice)}
              </p>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={createBooking.isPending}
            >
              {createBooking.isPending
                ? isStaff
                  ? 'Booking...'
                  : 'Redirecting to payment...'
                : isStaff
                  ? 'Confirm booking'
                  : 'Continue to payment'}
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}
