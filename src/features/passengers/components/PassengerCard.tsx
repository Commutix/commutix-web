import { useState } from 'react'
import { Mail, Pencil, Phone, Trash2, User } from 'lucide-react'
import { Button } from '../../../shared/components'
import type { Passenger } from '../types'

interface PassengerCardProps {
  passenger: Passenger
  isDeleting: boolean
  onEdit: (passenger: Passenger) => void
  onDelete: (passengerId: number) => Promise<void>
}

export function PassengerCard({
  passenger,
  isDeleting,
  onEdit,
  onDelete,
}: PassengerCardProps) {
  const [confirming, setConfirming] = useState(false)

  return (
    <article className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary">
            <User className="h-5 w-5" />
          </div>
          <div className="min-w-0 space-y-1">
            <h3 className="truncate text-base font-semibold text-slate-900">
              {passenger.full_name}
            </h3>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-slate-400" />
                {passenger.phone}
              </span>
              {passenger.email && (
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  <span className="truncate">{passenger.email}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-1.5 border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0">
          {confirming ? (
            <>
              <span className="mr-1 text-xs text-slate-500">Delete?</span>
              <Button
                size="sm"
                variant="danger"
                disabled={isDeleting}
                onClick={async () => {
                  await onDelete(passenger.id)
                  setConfirming(false)
                }}
              >
                {isDeleting ? 'Deleting...' : 'Confirm'}
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={isDeleting}
                onClick={() => setConfirming(false)}
              >
                Cancel
              </Button>
            </>
          ) : (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => onEdit(passenger)}
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="text-danger hover:bg-danger-light hover:text-danger"
                onClick={() => setConfirming(true)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            </>
          )}
        </div>
      </div>
    </article>
  )
}
