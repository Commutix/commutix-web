import { apiRequest } from '../../../shared/api/client'
import type {
  Passenger,
  PassengerCreatePayload,
  PassengerUpdatePayload,
} from '../types'

export const passengersApi = {
  listPassengers(): Promise<Passenger[]> {
    return apiRequest<Passenger[]>('/passengers', { method: 'GET' })
  },

  getPassenger(passengerId: number): Promise<Passenger> {
    return apiRequest<Passenger>(`/passengers/${passengerId}`, {
      method: 'GET',
    })
  },

  createPassenger(payload: PassengerCreatePayload): Promise<Passenger> {
    return apiRequest<Passenger>('/passengers', {
      method: 'POST',
      body: payload,
    })
  },

  updatePassenger(
    passengerId: number,
    payload: PassengerUpdatePayload,
  ): Promise<Passenger> {
    return apiRequest<Passenger>(`/passengers/${passengerId}`, {
      method: 'PATCH',
      body: payload,
    })
  },

  deletePassenger(passengerId: number): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/passengers/${passengerId}`, {
      method: 'DELETE',
    })
  },
}
