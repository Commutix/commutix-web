import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { passengersApi } from '../api/passengersApi'
import type { PassengerCreatePayload, PassengerUpdatePayload } from '../types'

export const passengerKeys = {
  all: ['passengers'] as const,
  detail: (passengerId: number) => ['passengers', passengerId] as const,
}

export function usePassengers(enabled = true) {
  return useQuery({
    queryKey: passengerKeys.all,
    queryFn: passengersApi.listPassengers,
    enabled,
  })
}

export function usePassenger(passengerId: number) {
  return useQuery({
    queryKey: passengerKeys.detail(passengerId),
    queryFn: () => passengersApi.getPassenger(passengerId),
    enabled: Number.isInteger(passengerId) && passengerId > 0,
  })
}

export function useCreatePassenger() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: PassengerCreatePayload) =>
      passengersApi.createPassenger(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: passengerKeys.all })
    },
  })
}

export function useUpdatePassenger() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      passengerId,
      payload,
    }: {
      passengerId: number
      payload: PassengerUpdatePayload
    }) => passengersApi.updatePassenger(passengerId, payload),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: passengerKeys.all })
      queryClient.setQueryData(passengerKeys.detail(updated.id), updated)
    },
  })
}

export function useDeletePassenger() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (passengerId: number) =>
      passengersApi.deletePassenger(passengerId),
    onSuccess: (_data, passengerId) => {
      queryClient.invalidateQueries({ queryKey: passengerKeys.all })
      queryClient.removeQueries({ queryKey: passengerKeys.detail(passengerId) })
    },
  })
}
