export interface Passenger {
  id: number
  full_name: string
  phone: string
  email: string | null
  created_at: string
  updated_at: string
}

export interface PassengerCreatePayload {
  full_name: string
  phone: string
  email: string | null
}

export type PassengerUpdatePayload = Partial<PassengerCreatePayload>

export interface PassengerFormValues {
  full_name: string
  phone: string
  email: string
}

export type PassengerFieldErrors = Partial<Record<keyof PassengerFormValues, string>>
