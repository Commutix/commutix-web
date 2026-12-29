import { Link } from 'react-router-dom'
import { ArrowRight, Clock } from 'lucide-react'
import {
  formatDate,
  formatDuration,
  formatIDR,
  formatTime,
} from '../../../shared/utils/format'
import type { Trip } from '../types'
import { SeatAvailabilityBadge } from './SeatAvailabilityBadge'

interface TripCardProps {
  trip: Trip
}

export function TripCard({ trip }: TripCardProps) {
  const duration = formatDuration(trip.departure_time, trip.arrival_time)

  return (
    <Link
      to={`/trips/${trip.id}`}
      className="group block rounded-2xl border border-slate-200 bg-surface p-5 shadow-sm transition-all hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Route & Schedule */}
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
            <span className="font-mono font-semibold text-slate-700">
              Trip #{trip.id}
            </span>
            <span className="text-slate-300">•</span>
            <span>{formatDate(trip.departure_time)}</span>
            <span className="text-slate-300">•</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {duration}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="min-w-0">
              <p className="font-mono text-lg font-semibold leading-none text-slate-900">
                {formatTime(trip.departure_time)}
              </p>
              <p className="mt-1 truncate text-sm font-medium text-slate-700">
                {trip.origin}
              </p>
            </div>

            <div className="flex flex-1 items-center gap-2 px-1">
              <div className="h-px flex-1 bg-slate-200 transition-colors group-hover:bg-primary/40" />
              <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-primary" />
            </div>

            <div className="min-w-0 text-right">
              <p className="font-mono text-lg font-semibold leading-none text-slate-900">
                {formatTime(trip.arrival_time)}
              </p>
              <p className="mt-1 truncate text-sm font-medium text-slate-700">
                {trip.destination}
              </p>
            </div>
          </div>
        </div>

        {/* Price & Availability */}
        <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:min-w-[175px] sm:flex-col sm:items-end sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
          <div className="text-left sm:text-right">
            <p className="text-xs text-slate-500">Fare per seat</p>
            <p className="font-mono text-xl font-bold tracking-tight text-primary">
              {formatIDR(trip.price)}
            </p>
          </div>
          <SeatAvailabilityBadge seats={trip.available_seats} />
        </div>
      </div>
    </Link>
  )
}
