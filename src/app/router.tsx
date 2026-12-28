import { createBrowserRouter, Navigate } from 'react-router-dom'
import { LoginPage, ProtectedRoute, RegisterPage } from '../features/auth'
import { StaffTripsPage, TripDetailPage, TripsPage } from '../features/trips'
import { AppLayout } from './layouts/AppLayout'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <TripsPage /> },
      { path: '/trips/:id', element: <TripDetailPage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      {
        path: '/staff/trips',
        element: (
          <ProtectedRoute requiredRole="staff">
            <StaffTripsPage />
          </ProtectedRoute>
        ),
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
