import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { tripsApi } from '../api/tripsApi'
import type { TripCreatePayload, TripUpdatePayload } from '../types'

export const tripKeys = {
  all: ['trips'] as const,
  detail: (tripId: number) => ['trips', tripId] as const,
}

export function useTrips() {
  return useQuery({
    queryKey: tripKeys.all,
    queryFn: tripsApi.listTrips,
  })
}

export function useTrip(tripId: number) {
  return useQuery({
    queryKey: tripKeys.detail(tripId),
    queryFn: () => tripsApi.getTrip(tripId),
    enabled: Number.isInteger(tripId) && tripId > 0,
  })
}

export function useCreateTrip() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: TripCreatePayload) => tripsApi.createTrip(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tripKeys.all })
    },
  })
}

export function useUpdateTrip() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      tripId,
      payload,
    }: {
      tripId: number
      payload: TripUpdatePayload
    }) => tripsApi.updateTrip(tripId, payload),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: tripKeys.all })
      queryClient.setQueryData(tripKeys.detail(updated.id), updated)
    },
  })
}

export function useDeleteTrip() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (tripId: number) => tripsApi.deleteTrip(tripId),
    onSuccess: (_data, tripId) => {
      queryClient.invalidateQueries({ queryKey: tripKeys.all })
      queryClient.removeQueries({ queryKey: tripKeys.detail(tripId) })
    },
  })
}
