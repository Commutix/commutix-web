import type { PassengerCreatePayload } from '../passengers/types'

export type PaymentStatus =
  | 'pending'
  | 'success'
  | 'failed'
  | 'cancelled'
  | (string & {})

export type StaffUpdatablePaymentStatus = 'failed'

export interface BookingPaymentStatusPayload {
  payment_status: StaffUpdatablePaymentStatus
}

export interface BookingTripSummary {
  id: number
  origin: string
  destination: string
  departure_time: string
  arrival_time: string
  price: string | number
}

export interface BookingPassenger {
  id: number
  full_name: string
  phone: string
  email: string | null
}

export interface Booking {
  id: number
  booking_code: string
  trip_id: number
  user_id: number | null
  seats_booked: number
  total_price: string | number
  payment_status: PaymentStatus
  stripe_session_id: string | null
  payment_verified_at: string | null
  passengers: BookingPassenger[]
  created_at: string
  trip: BookingTripSummary
}

export interface BookingCreateResponse extends Booking {
  checkout_url: string | null
}

export interface CheckoutUrlResponse {
  checkout_url: string
}

export interface VerifySessionPayload {
  session_id: string
  cancel?: boolean
}

export interface PaymentVerificationResponse {
  verified: boolean
  payment_status: PaymentStatus
  stripe_status: string
  stripe_payment_status: string
  message: string
  booking: Booking | null
}

export interface BookingPassengerInput {
  passenger?: PassengerCreatePayload
  saved_passenger_id?: number
  save_passenger?: boolean
}

export interface BookingCreatePayload {
  trip_id: number
  seats_booked: number
  passengers: BookingPassengerInput[]
}

export interface BookingLookupParams {
  booking_code: string
  last_name: string
}
