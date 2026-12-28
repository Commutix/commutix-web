import type { ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { Button, EmptyState, Spinner } from '../../../shared/components'
import { useAuth } from '../hooks/useAuth'
import type { UserRole } from '../types'

interface ProtectedRouteProps {
  children: ReactNode
  requiredRole?: UserRole
}

export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { user, isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="py-20">
        <Spinner label="Checking your session..." />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  if (requiredRole && user?.role !== requiredRole) {
    return (
      <div className="mx-auto max-w-lg py-16">
        <EmptyState
          icon={<ShieldAlert className="h-6 w-6 text-tertiary" />}
          title="Staff access required"
          description="Your account does not have permission to manage trips. Sign in with a staff account or return to the trip catalog."
          action={
            <Link to="/">
              <Button variant="outline">Back to Trips</Button>
            </Link>
          }
        />
      </div>
    )
  }

  return <>{children}</>
}
