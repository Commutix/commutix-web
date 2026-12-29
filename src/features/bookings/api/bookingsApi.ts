import { apiRequest } from '../../../shared/api/client'
import type {
  Booking,
  BookingCreatePayload,
  BookingLookupParams,
} from '../types'

export const bookingsApi = {
  createBooking(payload: BookingCreatePayload): Promise<Booking> {
    return apiRequest<Booking>('/bookings', {
      method: 'POST',
      body: payload,
    })
  },

  listMyBookings(): Promise<Booking[]> {
    return apiRequest<Booking[]>('/bookings/me', { method: 'GET' })
  },

  getMyBooking(bookingId: number): Promise<Booking> {
    return apiRequest<Booking>(`/bookings/${bookingId}`, { method: 'GET' })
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
