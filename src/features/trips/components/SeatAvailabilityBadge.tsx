import { Badge, type BadgeTone } from '../../../shared/components'

interface SeatAvailabilityBadgeProps {
  seats: number
}

export function SeatAvailabilityBadge({ seats }: SeatAvailabilityBadgeProps) {
  let tone: BadgeTone = 'green'
  let label = `${seats} seats left`

  if (seats <= 0) {
    tone = 'red'
    label = 'Sold out'
  } else if (seats === 1) {
    tone = 'amber'
    label = '1 seat left'
  } else if (seats <= 5) {
    tone = 'amber'
    label = `Only ${seats} left`
  }

  return <Badge tone={tone}>{label}</Badge>
}
