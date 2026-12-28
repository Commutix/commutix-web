import type { ReactNode } from 'react'

export type BadgeTone = 'blue' | 'green' | 'amber' | 'red' | 'slate'

const toneClasses: Record<BadgeTone, string> = {
  blue: 'bg-primary-light text-primary ring-primary/15',
  green: 'bg-secondary-light text-secondary ring-secondary/20',
  amber: 'bg-tertiary-light text-tertiary ring-tertiary/20',
  red: 'bg-danger-light text-danger ring-danger/20',
  slate: 'bg-slate-100 text-slate-700 ring-slate-200',
}

export interface BadgeProps {
  tone?: BadgeTone
  children: ReactNode
  className?: string
}

export function Badge({ tone = 'slate', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  )
}
