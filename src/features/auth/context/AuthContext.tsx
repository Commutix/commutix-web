import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { setUnauthorizedHandler } from '../../../shared/api/client'
import { tokenStorage } from '../../../shared/api/tokenStorage'
import { authApi } from '../api/authApi'
import type { AuthCredentials, AuthUser } from '../types'
import { AuthContext, type AuthContextValue } from './authContextValue'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(
    () => Boolean(tokenStorage.getAccessToken() || tokenStorage.getRefreshToken()),
  )

  const clearSession = useCallback(() => {
    tokenStorage.clearTokens()
    setUser(null)
    queryClient.clear()
  }, [queryClient])

  useEffect(() => {
    setUnauthorizedHandler(clearSession)
    return () => setUnauthorizedHandler(null)
  }, [clearSession])

  useEffect(() => {
    const hasTokens = Boolean(
      tokenStorage.getAccessToken() || tokenStorage.getRefreshToken(),
    )
    if (!hasTokens) {
      return
    }

    let cancelled = false
    authApi
      .getRole()
      .then((profile) => {
        if (!cancelled) setUser(profile)
      })
      .catch(() => {
        if (!cancelled) clearSession()
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [clearSession])

  const login = useCallback(async (credentials: AuthCredentials) => {
    const tokens = await authApi.login(credentials)
    tokenStorage.setTokens(tokens.access_token, tokens.refresh_token)
    const profile = await authApi.getRole()
    setUser(profile)
    return profile
  }, [])

  const register = useCallback(async (credentials: AuthCredentials) => {
    await authApi.register(credentials)
  }, [])

  const logout = useCallback(async () => {
    const refreshToken = tokenStorage.getRefreshToken()
    try {
      if (refreshToken) {
        await authApi.logout(refreshToken)
      }
    } catch {
      // Clear local session even if revoking on the server fails.
    } finally {
      clearSession()
    }
  }, [clearSession])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isStaff: user?.role === 'staff',
      isLoading,
      login,
      register,
      logout,
    }),
    [user, isLoading, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
