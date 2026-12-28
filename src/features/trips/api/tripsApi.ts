import { apiRequest } from '../../../shared/api/client'
import type { Trip, TripCreatePayload, TripUpdatePayload } from '../types'

export const tripsApi = {
  listTrips(): Promise<Trip[]> {
    return apiRequest<Trip[]>('/trips', { method: 'GET', skipAuth: true })
  },

  getTrip(tripId: number): Promise<Trip> {
    return apiRequest<Trip>(`/trips/${tripId}`, {
      method: 'GET',
      skipAuth: true,
    })
  },

  createTrip(payload: TripCreatePayload): Promise<Trip> {
    return apiRequest<Trip>('/trips', {
      method: 'POST',
      body: payload,
    })
  },

  updateTrip(tripId: number, payload: TripUpdatePayload): Promise<Trip> {
    return apiRequest<Trip>(`/trips/${tripId}`, {
      method: 'PATCH',
      body: payload,
    })
  },

  deleteTrip(tripId: number): Promise<{ message: string }> {
    return apiRequest<{ message: string }>(`/trips/${tripId}`, {
      method: 'DELETE',
    })
  },
}
