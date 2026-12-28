export type UserRole = 'customer' | 'staff'

export interface AuthCredentials {
  email: string
  password: string
}

export interface TokenResponse {
  access_token: string
  refresh_token: string
  token_type: string
}

export interface AuthUser {
  email: string
  role: UserRole
}

export interface RegisterResponse {
  message: string
  email: string
}
