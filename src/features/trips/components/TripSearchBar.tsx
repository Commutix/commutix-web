import { Calendar, MapPin, RotateCcw, Search } from 'lucide-react'
import { Button } from '../../../shared/components'
import type { TripFilters } from '../types'

interface TripSearchBarProps {
  filters: TripFilters
  onChange: (next: TripFilters) => void
  onReset: () => void
  hasActiveFilters: boolean
}

export function TripSearchBar({
  filters,
  onChange,
  onReset,
  hasActiveFilters,
}: TripSearchBarProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-surface p-4 shadow-sm sm:p-5">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
        <div className="md:col-span-4">
          <label
            htmlFor="filter-origin"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            From
          </label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="filter-origin"
              type="text"
              placeholder="Origin city (e.g. Jakarta)"
              value={filters.origin}
              onChange={(e) => onChange({ ...filters, origin: e.target.value })}
              className="block w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        <div className="md:col-span-4">
          <label
            htmlFor="filter-destination"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            To
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="filter-destination"
              type="text"
              placeholder="Destination city (e.g. Bandung)"
              value={filters.destination}
              onChange={(e) =>
                onChange({ ...filters, destination: e.target.value })
              }
              className="block w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor="filter-date"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            Departure date
          </label>
          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="filter-date"
              type="date"
              value={filters.date}
              onChange={(e) => onChange({ ...filters, date: e.target.value })}
              className="block w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        <div className="md:col-span-1">
          <Button
            variant="outline"
            className="h-[42px] w-full"
            onClick={onReset}
            disabled={!hasActiveFilters}
            title="Clear filters"
          >
            <RotateCcw className="h-4 w-4" />
            <span className="md:hidden">Clear</span>
          </Button>
        </div>
      </div>
    </div>
  )
}
