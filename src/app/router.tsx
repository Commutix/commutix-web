import { createBrowserRouter, Navigate } from 'react-router-dom'
import { LoginPage, ProtectedRoute, RegisterPage } from '../features/auth'
import {
  BookingDetailPage,
  LookupBookingPage,
  MyBookingsPage,
  StaffBookingsPage,
} from '../features/bookings'
import { SavedPassengersPage } from '../features/passengers'
import { StaffTripsPage, TripDetailPage, TripsPage } from '../features/trips'
import { AppLayout } from './layouts/AppLayout'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <TripsPage /> },
      { path: '/trips/:id', element: <TripDetailPage /> },
      { path: '/bookings/lookup', element: <LookupBookingPage /> },
      {
        path: '/bookings',
        element: (
          <ProtectedRoute>
            <MyBookingsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/bookings/:id',
        element: (
          <ProtectedRoute>
            <BookingDetailPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/passengers',
        element: (
          <ProtectedRoute requiredRole="customer">
            <SavedPassengersPage />
          </ProtectedRoute>
        ),
      },
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      {
        path: '/staff/bookings',
        element: (
          <ProtectedRoute requiredRole="staff">
            <StaffBookingsPage />
          </ProtectedRoute>
        ),
      },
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
