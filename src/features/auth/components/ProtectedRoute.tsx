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
    const isStaffRequired = requiredRole === 'staff'
    return (
      <div className="mx-auto max-w-lg py-16">
        <EmptyState
          icon={<ShieldAlert className="h-6 w-6 text-tertiary" />}
          title={
            isStaffRequired ? 'Staff access required' : 'Customer access only'
          }
          description={
            isStaffRequired
              ? 'Your account does not have permission to access this page. Sign in with a staff account or return to the trip catalog.'
              : 'Saved passengers are only available for customer accounts.'
          }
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
