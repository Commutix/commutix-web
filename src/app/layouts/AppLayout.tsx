import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LogOut, Ticket } from 'lucide-react'
import { useAuth } from '../../features/auth'
import { Badge, Button } from '../../shared/components'

const CURRENT_YEAR = new Date().getFullYear()

function navLinkClasses(isActive: boolean): string {
  return `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-primary-light text-primary'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`
}

export function AppLayout() {
  const { user, isAuthenticated, isStaff, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const isBookingDetailPath =
    pathname.startsWith('/bookings/') && !pathname.startsWith('/bookings/lookup')
  const isMyBookingsActive = pathname === '/bookings' || isBookingDetailPath
  const isStaffBookingsActive =
    pathname === '/staff/bookings' || isBookingDetailPath

  const navLinks = (
    <>
      <NavLink
        to="/"
        end
        className={({ isActive }) => navLinkClasses(isActive)}
      >
        Trips
      </NavLink>
      <NavLink
        to="/bookings/lookup"
        className={({ isActive }) => navLinkClasses(isActive)}
      >
        Find Booking
      </NavLink>
      {isAuthenticated && !isStaff && (
        <>
          <Link
            to="/bookings"
            aria-current={isMyBookingsActive ? 'page' : undefined}
            className={navLinkClasses(isMyBookingsActive)}
          >
            My Bookings
          </Link>
          <NavLink
            to="/passengers"
            className={({ isActive }) => navLinkClasses(isActive)}
          >
            Passengers
          </NavLink>
        </>
      )}
      {isStaff && (
        <>
          <Link
            to="/staff/bookings"
            aria-current={isStaffBookingsActive ? 'page' : undefined}
            className={navLinkClasses(isStaffBookingsActive)}
          >
            Bookings
          </Link>
          <NavLink
            to="/staff/trips"
            className={({ isActive }) => navLinkClasses(isActive)}
          >
            Manage Trips
          </NavLink>
        </>
      )}
    </>
  )

  async function handleLogout() {
    await logout()
    navigate('/', { replace: true })
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link
              to="/"
              className="flex items-center gap-2 font-bold tracking-tight text-slate-900"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
                <Ticket className="h-4 w-4" />
              </span>
              <span className="text-lg">Commutix</span>
            </Link>

            <nav className="hidden items-center gap-1 lg:flex">{navLinks}</nav>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {isAuthenticated && user ? (
              <>
                <div className="hidden items-center gap-2 xl:flex">
                  <span className="max-w-[180px] truncate text-sm text-slate-600">
                    {user.email}
                  </span>
                  <Badge tone={isStaff ? 'blue' : 'slate'}>{user.role}</Badge>
                </div>
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Sign in
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Create account</Button>
                </Link>
              </>
            )}
          </div>
        </div>

        <nav className="flex items-center gap-1 overflow-x-auto border-t border-slate-100 px-4 py-2 lg:hidden">
          {navLinks}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-6">
          <p>© {CURRENT_YEAR} Commutix. Intercity trip schedules &amp; availability.</p>
          <p>Prices displayed in Indonesian Rupiah (IDR).</p>
        </div>
      </footer>
    </div>
  )
}
