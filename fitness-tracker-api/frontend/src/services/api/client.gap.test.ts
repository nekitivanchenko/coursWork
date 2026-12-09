import { apiRequest, refreshTokens, tokenStore, ApiError } from './client'
import type { JwtAuthentication } from '@/types/api'

describe('api client - gap checks', () => {
  beforeEach(() => {
    localStorage.clear()
    tokenStore.clear()
  })

  it('clears refresh token from storage when refresh request fails', async () => {
    tokenStore.save({
      token: 'access-token',
      refreshToken: 'stale-refresh-token',
    } as JwtAuthentication)

    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({}),
    } as Response)

    await expect(refreshTokens()).resolves.toBeNull()

    expect(tokenStore.refreshToken).toBeNull()
  })

  it('throws ApiError carrying server error message', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ message: 'Workout validation failed' }),
    } as Response)

    await expect(apiRequest('/api/v1/workouts')).rejects.toMatchObject({
      status: 400,
      message: 'Workout validation failed',
    })
  })

  it('returns undefined for 204 no-content responses', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 204,
      text: async () => '',
    } as Response)

    await expect(apiRequest('/api/v1/workouts/1')).resolves.toBeUndefined()
  })
})
