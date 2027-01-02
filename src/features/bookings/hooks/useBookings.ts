import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { passengerKeys } from '../../passengers/hooks/usePassengers'
import { tripKeys } from '../../trips/hooks/useTrips'
import { bookingsApi } from '../api/bookingsApi'
import type {
  BookingCreatePayload,
  BookingLookupParams,
  BookingPaymentStatusPayload,
  PaymentStatus,
  VerifySessionPayload,
} from '../types'

export const bookingKeys = {
  all: ['bookings'] as const,
  list: (paymentStatus?: PaymentStatus) =>
    ['bookings', 'list', paymentStatus ?? 'all'] as const,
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

export function useAllBookings(paymentStatus?: PaymentStatus) {
  return useQuery({
    queryKey: bookingKeys.list(paymentStatus),
    queryFn: () => bookingsApi.listAllBookings(paymentStatus),
  })
}

export function useMyBookings(enabled = true) {
  return useQuery({
    queryKey: bookingKeys.me,
    queryFn: bookingsApi.listMyBookings,
    enabled,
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

export function useVerifySession() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: VerifySessionPayload) =>
      bookingsApi.verifySession(payload),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.all })
      if (result.booking) {
        queryClient.setQueryData(
          bookingKeys.detail(result.booking.id),
          result.booking,
        )
      }
      if (result.payment_status === 'failed') {
        queryClient.invalidateQueries({ queryKey: tripKeys.all })
        if (result.booking) {
          queryClient.invalidateQueries({
            queryKey: tripKeys.detail(result.booking.trip_id),
          })
        }
      }
    },
  })
}

export function useCheckoutUrl() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (bookingId: number) => bookingsApi.getCheckoutUrl(bookingId),
    onError: (_err, bookingId) => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.all })
      queryClient.invalidateQueries({ queryKey: bookingKeys.detail(bookingId) })
      queryClient.invalidateQueries({ queryKey: tripKeys.all })
    },
  })
}

export function useVerifyPayment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (bookingId: number) => bookingsApi.verifyPayment(bookingId),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.all })
      if (result.booking) {
        queryClient.setQueryData(
          bookingKeys.detail(result.booking.id),
          result.booking,
        )
      }
      if (result.payment_status === 'failed') {
        queryClient.invalidateQueries({ queryKey: tripKeys.all })
        if (result.booking) {
          queryClient.invalidateQueries({
            queryKey: tripKeys.detail(result.booking.trip_id),
          })
        }
      }
    },
  })
}

export function useUpdatePaymentStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      bookingId,
      payload,
    }: {
      bookingId: number
      payload: BookingPaymentStatusPayload
    }) => bookingsApi.updatePaymentStatus(bookingId, payload),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.all })
      queryClient.setQueryData(bookingKeys.detail(updated.id), updated)
      if (updated.payment_status === 'failed') {
        queryClient.invalidateQueries({ queryKey: tripKeys.all })
        queryClient.invalidateQueries({
          queryKey: tripKeys.detail(updated.trip_id),
        })
      }
    },
  })
}

export function useCancelBooking() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (bookingId: number) => bookingsApi.cancelBooking(bookingId),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: bookingKeys.all })
      queryClient.setQueryData(bookingKeys.detail(updated.id), updated)
      queryClient.invalidateQueries({ queryKey: tripKeys.all })
      queryClient.invalidateQueries({
        queryKey: tripKeys.detail(updated.trip_id),
      })
    },
  })
}
