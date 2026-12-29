import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { passengerKeys } from '../../passengers/hooks/usePassengers'
import { tripKeys } from '../../trips/hooks/useTrips'
import { bookingsApi } from '../api/bookingsApi'
import type { BookingCreatePayload, BookingLookupParams } from '../types'

export const bookingKeys = {
  all: ['bookings'] as const,
  me: ['bookings', 'me'] as const,
  detail: (bookingId: number) => ['bookings', 'detail', bookingId] as const,
  lookup: (params: BookingLookupParams) =>
    [
      'bookings',
      'lookup',
      params.booking_code.trim().toUpperCase(),
      params.last_name.trim().toLowerCase(),
    ] as const,
}

export function useMyBookings() {
  return useQuery({
    queryKey: bookingKeys.me,
    queryFn: bookingsApi.listMyBookings,
  })
}

export function useMyBooking(bookingId: number) {
  return useQuery({
    queryKey: bookingKeys.detail(bookingId),
    queryFn: () => bookingsApi.getMyBooking(bookingId),
    enabled: Number.isInteger(bookingId) && bookingId > 0,
  })
}

export function useLookupBooking(params: BookingLookupParams | null) {
  const hasParams = Boolean(
    params?.booking_code.trim() && params?.last_name.trim(),
  )
  return useQuery({
    queryKey: hasParams
      ? bookingKeys.lookup(params!)
      : ['bookings', 'lookup', 'idle'],
    queryFn: () => bookingsApi.lookupBooking(params!),
    enabled: hasParams,
    retry: false,
  })
}

export function useCreateBooking() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: BookingCreatePayload) =>
      bookingsApi.createBooking(payload),
    onSuccess: (created, variables) => {
      queryClient.invalidateQueries({ queryKey: tripKeys.all })
      queryClient.invalidateQueries({ queryKey: tripKeys.detail(created.trip_id) })
      if (created.user_id !== null) {
        queryClient.invalidateQueries({ queryKey: bookingKeys.me })
        queryClient.setQueryData(bookingKeys.detail(created.id), created)
      }
      if (variables.passengers.some((p) => p.save_passenger)) {
        queryClient.invalidateQueries({ queryKey: passengerKeys.all })
      }
    },
  })
}
