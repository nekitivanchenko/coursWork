import type { JwtAuthentication } from '@/types/api'

const TOKEN_KEY = 'token'
const REFRESH_TOKEN_KEY = 'refreshToken'

export class ApiError extends Error {
  status: number

  constructor(status: number, message?: string) {
    super(message ?? `HTTP ${status}`)
    this.name = 'ApiError'
    this.status = status
  }
}

export const tokenStore = {
  get accessToken(): string | null {
    return localStorage.getItem(TOKEN_KEY)
  },
  get refreshToken(): string | null {
    return localStorage.getItem(REFRESH_TOKEN_KEY)
  },
  save(tokens: JwtAuthentication) {
    localStorage.setItem(TOKEN_KEY, tokens.token)
    if (tokens.refreshToken) {
      localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken)
    }
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(REFRESH_TOKEN_KEY)
  },
}

let refreshPromise: Promise<string | null> | null = null

export function refreshTokens(): Promise<string | null> {
  if (refreshPromise) return refreshPromise

  const refreshToken = tokenStore.refreshToken
  if (!refreshToken) return Promise.resolve(null)

  refreshPromise = fetch('/api/v1/users/auth/refresh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  })
    .then(async (res) => {
      if (!res.ok) return null
      const tokens = (await res.json()) as JwtAuthentication
      tokenStore.save(tokens)
      return tokens.token
    })
    .catch(() => null)
    .finally(() => {
      refreshPromise = null
    })

  return refreshPromise
}

interface ApiOptions extends Omit<RequestInit, 'body'> {
  body?: unknown
}

async function requestWithAuth(
  path: string,
  init: RequestInit,
): Promise<Response> {
  const send = (token: string | null) => {
    const headers = new Headers(init.headers)
    if (token) headers.set('Authorization', `Bearer ${token}`)
    return fetch(path, { ...init, headers })
  }

  let res = await send(tokenStore.accessToken)

  if (res.status === 401) {
    const token = await refreshTokens()
    if (token) {
      res = await send(token)
    }
  }

  if (res.status === 401) {
    window.dispatchEvent(new Event('auth:expired'))
    throw new ApiError(401, 'Unauthorized')
  }

  return res
}

export async function apiRequest<T = void>(
  path: string,
  options: ApiOptions = {},
): Promise<T> {
  const { body, headers, ...rest } = options
  const isFormData = body instanceof FormData
  const requestHeaders = new Headers(headers)

  if (body !== undefined && !isFormData) {
    requestHeaders.set('Content-Type', 'application/json')
  }

  const res = await requestWithAuth(path, {
    ...rest,
    headers: requestHeaders,
    body:
      body === undefined
        ? undefined
        : isFormData
          ? (body as FormData)
          : JSON.stringify(body),
  })

  if (!res.ok) {
    let message: string | undefined
    try {
      const data = (await res.json()) as { message?: string }
      message = data.message
    } catch {

    }
    throw new ApiError(res.status, message)
  }

  if (res.status === 204) return undefined as T

  const text = await res.text()
  return (text ? JSON.parse(text) : undefined) as T
}

export async function apiBlob(path: string): Promise<Blob> {
  const res = await requestWithAuth(path, {})
  if (!res.ok) throw new ApiError(res.status)
  return res.blob()
}
