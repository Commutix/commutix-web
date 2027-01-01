import { Badge, type BadgeTone } from '../../../shared/components'
import type { PaymentStatus } from '../types'

interface PaymentStatusBadgeProps {
  status: PaymentStatus
}

const statusMap: Record<string, { tone: BadgeTone; label: string }> = {
  pending: { tone: 'amber', label: 'Pending payment' },
  success: { tone: 'green', label: 'Paid' },
  failed: { tone: 'red', label: 'Failed' },
  cancelled: { tone: 'slate', label: 'Cancelled' },
}

export function PaymentStatusBadge({ status }: PaymentStatusBadgeProps) {
  const mapped = statusMap[status.toLowerCase()]
  const tone = mapped?.tone ?? 'slate'
  const label =
    mapped?.label ?? status.charAt(0).toUpperCase() + status.slice(1)

  return <Badge tone={tone}>{label}</Badge>
}
