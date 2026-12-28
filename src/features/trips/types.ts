export interface Trip {
  id: number
  origin: string
  destination: string
  departure_time: string
  arrival_time: string
  price: string | number
  available_seats: number
  created_at: string
}

export interface TripCreatePayload {
  origin: string
  destination: string
  departure_time: string
  arrival_time: string
  price: number
  available_seats: number
}

export type TripUpdatePayload = Partial<TripCreatePayload>

export interface TripFilters {
  origin: string
  destination: string
  date: string
}
