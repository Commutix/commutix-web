export interface SpinnerProps {
  label?: string
  className?: string
}

export function Spinner({ label = 'Loading...', className = '' }: SpinnerProps) {
  return (
    <div
      role="status"
      className={`flex items-center justify-center gap-2.5 text-sm text-slate-500 ${className}`}
    >
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-primary" />
      <span>{label}</span>
    </div>
  )
}
