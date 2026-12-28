import { ApiError, extractErrorMessage } from './errors'
import { tokenStorage } from './tokenStorage'

const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '/api').replace(/\/$/, '')

type UnauthorizedHandler = () => void

let onUnauthorized: UnauthorizedHandler | null = null
let activeRefreshPromise: Promise<string | null> | null = null

export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  onUnauthorized = handler
}

async function parseJsonSafe(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text) as unknown
  } catch {
    return text
  }
}

async function refreshAccessToken(): Promise<string | null> {
  if (activeRefreshPromise) {
    return activeRefreshPromise
  }

  const refreshToken = tokenStorage.getRefreshToken()
  if (!refreshToken) {
    return null
  }

  activeRefreshPromise = (async () => {
    try {
      const response = await fetch(`${BASE_URL}/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
      })

      if (!response.ok) {
        tokenStorage.clearTokens()
        onUnauthorized?.()
        return null
      }

      const data = (await response.json()) as {
        access_token: string
        refresh_token: string
      }
      tokenStorage.setTokens(data.access_token, data.refresh_token)
      return data.access_token
    } catch {
      return null
    } finally {
      activeRefreshPromise = null
    }
  })()

  return activeRefreshPromise
}

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
  /** Skip attaching Authorization header and retrying on 401 (used for login/register/refresh). */
  skipAuth?: boolean
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, skipAuth = false, headers: customHeaders, ...rest } = options
  const normalizedPath = path.startsWith('/') ? path : `/${path}`

  const execute = async (token: string | null): Promise<Response> => {
    const headers = new Headers(customHeaders)
    if (body !== undefined && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json')
    }
    if (!skipAuth && token) {
      headers.set('Authorization', `Bearer ${token}`)
    }

    return fetch(`${BASE_URL}${normalizedPath}`, {
      ...rest,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  }

  let response = await execute(tokenStorage.getAccessToken())

  if (response.status === 401 && !skipAuth && tokenStorage.getRefreshToken()) {
    const newAccessToken = await refreshAccessToken()
    if (newAccessToken) {
      response = await execute(newAccessToken)
    }
  }

  const data = await parseJsonSafe(response)

  if (!response.ok) {
    const message = extractErrorMessage(
      data,
      `Request failed with status ${response.status}`,
    )
    throw new ApiError(response.status, message, data)
  }

  return data as T
}
