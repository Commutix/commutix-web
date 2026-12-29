import type { ReactNode } from 'react'
import { AlertCircle, CheckCircle2, Info } from 'lucide-react'

export type AlertTone = 'error' | 'success' | 'info' | 'warning'

const toneClasses: Record<AlertTone, string> = {
  error: 'border-danger/20 bg-danger-light text-danger',
  success: 'border-secondary/20 bg-secondary-light text-secondary',
  info: 'border-primary/20 bg-primary-light text-primary',
  warning: 'border-tertiary/20 bg-tertiary-light text-tertiary',
}

const toneIcons: Record<AlertTone, ReactNode> = {
  error: <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />,
  success: <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />,
  info: <Info className="mt-0.5 h-4 w-4 shrink-0" />,
  warning: <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />,
}

export interface AlertProps {
  tone?: AlertTone
  children: ReactNode
  className?: string
}

export function Alert({ tone = 'error', children, className = '' }: AlertProps) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-2 rounded-lg border px-3.5 py-2.5 text-sm ${toneClasses[tone]} ${className}`}
    >
      {toneIcons[tone]}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
