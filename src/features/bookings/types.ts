import type { PassengerCreatePayload } from '../passengers/types'

export type PaymentStatus = 'pending' | (string & {})

export interface BookingTripSummary {
  id: number
  origin: string
  destination: string
  departure_time: string
  arrival_time: string
  price: string | number
}

export interface Booking {
  id: number
  booking_code: string
  trip_id: number
  user_id: number | null
  seats_booked: number
  total_price: string | number
  payment_status: PaymentStatus
  passenger_full_name: string
  passenger_phone: string
  passenger_email: string | null
  created_at: string
  trip: BookingTripSummary
}

export interface BookingCreatePayload {
  trip_id: number
  seats_booked: number
  passenger?: PassengerCreatePayload
  saved_passenger_id?: number
  save_passenger?: boolean
}

export interface BookingLookupParams {
  booking_code: string
  last_name: string
}
