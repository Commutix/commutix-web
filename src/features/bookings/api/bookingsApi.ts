import { apiRequest } from '../../../shared/api/client'
import type {
  Booking,
  BookingCreatePayload,
  BookingLookupParams,
  BookingPaymentStatusPayload,
  PaymentStatus,
} from '../types'

export const bookingsApi = {
  createBooking(payload: BookingCreatePayload): Promise<Booking> {
    return apiRequest<Booking>('/bookings', {
      method: 'POST',
      body: payload,
    })
  },

  listAllBookings(paymentStatus?: PaymentStatus): Promise<Booking[]> {
    const query = paymentStatus
      ? `?${new URLSearchParams({ payment_status: paymentStatus }).toString()}`
      : ''
    return apiRequest<Booking[]>(`/bookings${query}`, { method: 'GET' })
  },

  listMyBookings(): Promise<Booking[]> {
    return apiRequest<Booking[]>('/bookings/me', { method: 'GET' })
  },

  getMyBooking(bookingId: number): Promise<Booking> {
    return apiRequest<Booking>(`/bookings/${bookingId}`, { method: 'GET' })
  },

  updatePaymentStatus(
    bookingId: number,
    payload: BookingPaymentStatusPayload,
  ): Promise<Booking> {
    return apiRequest<Booking>(`/bookings/${bookingId}/payment-status`, {
      method: 'PATCH',
      body: payload,
    })
  },

  cancelBooking(bookingId: number): Promise<Booking> {
    return apiRequest<Booking>(`/bookings/${bookingId}/cancel`, {
      method: 'POST',
    })
  },

  lookupBooking(params: BookingLookupParams): Promise<Booking> {
    const query = new URLSearchParams({
      booking_code: params.booking_code.trim().toUpperCase(),
      last_name: params.last_name.trim(),
    })
    return apiRequest<Booking>(`/bookings/lookup?${query.toString()}`, {
      method: 'GET',
      skipAuth: true,
    })
  },
}
