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
import type { Booking } from '../types'

interface BookingFormProps {
  trip: Trip
  onSuccess: (booking: Booking) => void
}

const EMPTY_PASSENGER: PassengerFormValues = {
  full_name: '',
  phone: '',
  email: '',
}

export function BookingForm({ trip, onSuccess }: BookingFormProps) {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth()
  const { data: savedPassengers = [], isLoading: loadingSaved } =
    usePassengers(isAuthenticated)
  const createBooking = useCreateBooking()

  const [seatsInput, setSeatsInput] = useState(1)
  const [modeOverride, setModeOverride] = useState<'saved' | 'new' | null>(null)
  const [selectedSavedId, setSelectedSavedId] = useState<number | null>(null)
  const [passengerValues, setPassengerValues] =
    useState<PassengerFormValues>(EMPTY_PASSENGER)
  const [savePassenger, setSavePassenger] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<PassengerFieldErrors>({})
  const [error, setError] = useState<string | null>(null)

  const soldOut = trip.available_seats <= 0
  const maxSeats = Math.max(1, trip.available_seats)
  const seatsBooked = Math.min(Math.max(1, seatsInput), maxSeats)
  const totalPrice = Number(trip.price) * seatsBooked

  const hasSavedPassengers = isAuthenticated && savedPassengers.length > 0
  const passengerMode: 'saved' | 'new' =
    modeOverride === 'saved' && hasSavedPassengers
      ? 'saved'
      : modeOverride === 'new'
        ? 'new'
        : hasSavedPassengers
          ? 'saved'
          : 'new'

  const effectiveSavedId = savedPassengers.some((p) => p.id === selectedSavedId)
    ? selectedSavedId
    : (savedPassengers[0]?.id ?? null)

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

    try {
      let created: Booking
      if (passengerMode === 'saved') {
        if (effectiveSavedId === null) {
          setError('Please choose a saved passenger.')
          return
        }
        setFieldErrors({})
        created = await createBooking.mutateAsync({
          trip_id: trip.id,
          seats_booked: seatsBooked,
          saved_passenger_id: effectiveSavedId,
          save_passenger: false,
        })
      } else {
        const validationErrors = validatePassengerValues(passengerValues)
        if (Object.keys(validationErrors).length > 0) {
          setFieldErrors(validationErrors)
          return
        }
        setFieldErrors({})
        created = await createBooking.mutateAsync({
          trip_id: trip.id,
          seats_booked: seatsBooked,
          passenger: toPassengerPayload(passengerValues),
          save_passenger: isAuthenticated ? savePassenger : false,
        })
      }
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
          {isAuthenticated
            ? 'Choose a saved passenger or enter new passenger details.'
            : 'Complete your booking as a guest — no account required.'}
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

          {isAuthenticated && loadingSaved ? (
            <Spinner label="Loading saved passengers..." className="py-4" />
          ) : (
            <div className="space-y-4">
              {hasSavedPassengers && (
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setModeOverride('saved')
                      setFieldErrors({})
                    }}
                    className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                      passengerMode === 'saved'
                        ? 'bg-white text-primary shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Saved passenger
                  </button>
                  <button
                    type="button"
                    onClick={() => setModeOverride('new')}
                    className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                      passengerMode === 'new'
                        ? 'bg-white text-primary shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    New passenger
                  </button>
                </div>
              )}

              {passengerMode === 'saved' && hasSavedPassengers ? (
                <div className="space-y-2">
                  <label
                    htmlFor="saved-passenger-select"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Select passenger
                  </label>
                  <select
                    id="saved-passenger-select"
                    value={effectiveSavedId ?? ''}
                    disabled={createBooking.isPending}
                    onChange={(e) => setSelectedSavedId(Number(e.target.value))}
                    className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:bg-slate-50 disabled:text-slate-500"
                  >
                    {savedPassengers.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.full_name} — {p.phone}
                        {p.email ? ` (${p.email})` : ''}
                      </option>
                    ))}
                  </select>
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
                </div>
              ) : (
                <div className="space-y-4">
                  <PassengerFields
                    values={passengerValues}
                    errors={fieldErrors}
                    disabled={createBooking.isPending}
                    idPrefix="booking-passenger"
                    onChange={setPassengerValues}
                  />

                  {isAuthenticated ? (
                    <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                      <input
                        type="checkbox"
                        checked={savePassenger}
                        disabled={createBooking.isPending}
                        onChange={(e) => setSavePassenger(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary/40"
                      />
                      <span>Save this passenger for future bookings</span>
                    </label>
                  ) : (
                    <p className="text-xs text-slate-500">
                      Have an account?{' '}
                      <Link
                        to="/login"
                        state={{ from: `/trips/${trip.id}` }}
                        className="font-medium text-primary hover:underline"
                      >
                        Sign in
                      </Link>{' '}
                      to save passenger details and view your booking history.
                    </p>
                  )}
                </div>
              )}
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
              {createBooking.isPending ? 'Booking...' : 'Confirm booking'}
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}
