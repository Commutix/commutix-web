import { createContext } from 'react'
import type { AuthCredentials, AuthUser } from '../types'

export interface AuthContextValue {
  user: AuthUser | null
  isAuthenticated: boolean
  isStaff: boolean
  isLoading: boolean
  login: (credentials: AuthCredentials) => Promise<AuthUser>
  register: (credentials: AuthCredentials) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
