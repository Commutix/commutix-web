import { useState } from 'react'
import { ArrowRight, Pencil, Trash2 } from 'lucide-react'
import { Button } from '../../../shared/components'
import { formatDateTime, formatIDR } from '../../../shared/utils/format'
import type { Trip } from '../types'
import { SeatAvailabilityBadge } from './SeatAvailabilityBadge'

interface StaffTripTableProps {
  trips: Trip[]
  deletingTripId: number | null
  onEdit: (trip: Trip) => void
  onDelete: (tripId: number) => Promise<void>
}

export function StaffTripTable({
  trips,
  deletingTripId,
  onEdit,
  onDelete,
}: StaffTripTableProps) {
  const [confirmId, setConfirmId] = useState<number | null>(null)

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-surface shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Route</th>
              <th className="px-5 py-3.5">Departure</th>
              <th className="px-5 py-3.5">Arrival</th>
              <th className="px-5 py-3.5 text-right">Price</th>
              <th className="px-5 py-3.5">Availability</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {trips.map((trip) => {
              const isConfirming = confirmId === trip.id
              const isDeleting = deletingTripId === trip.id

              return (
                <tr key={trip.id} className="hover:bg-slate-50/70">
                  <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-900">
                    <div className="inline-flex items-center gap-1.5">
                      <span>{trip.origin}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                      <span>{trip.destination}</span>
                    </div>
                    <p className="text-xs font-normal text-slate-400">
                      Trip #{trip.id}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                    {formatDateTime(trip.departure_time)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                    {formatDateTime(trip.arrival_time)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right font-mono font-semibold text-slate-900">
                    {formatIDR(trip.price)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <SeatAvailabilityBadge seats={trip.available_seats} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    {isConfirming ? (
                      <div className="inline-flex items-center gap-2">
                        <span className="text-xs text-slate-500">Delete?</span>
                        <Button
                          size="sm"
                          variant="danger"
                          disabled={isDeleting}
                          onClick={async () => {
                            await onDelete(trip.id)
                            setConfirmId(null)
                          }}
                        >
                          {isDeleting ? 'Deleting...' : 'Confirm'}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isDeleting}
                          onClick={() => setConfirmId(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onEdit(trip)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-danger hover:bg-danger-light hover:text-danger"
                          onClick={() => setConfirmId(trip.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </Button>
                      </div>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
