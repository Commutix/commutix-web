import { apiRequest } from '../../../shared/api/client'
import type {
  AuthCredentials,
  AuthUser,
  RegisterResponse,
  TokenResponse,
} from '../types'

export const authApi = {
  login(credentials: AuthCredentials): Promise<TokenResponse> {
    return apiRequest<TokenResponse>('/login', {
      method: 'POST',
      body: credentials,
      skipAuth: true,
    })
  },

  register(credentials: AuthCredentials): Promise<RegisterResponse> {
    return apiRequest<RegisterResponse>('/register', {
      method: 'POST',
      body: credentials,
      skipAuth: true,
    })
  },

  logout(refreshToken: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>('/logout', {
      method: 'POST',
      body: { refresh_token: refreshToken },
      skipAuth: true,
    })
  },

  getMe(): Promise<AuthUser> {
    return apiRequest<AuthUser>('/me', {
      method: 'GET',
    })
  },
}
