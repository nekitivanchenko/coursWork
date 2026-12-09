import type { JwtAuthentication } from '@/types/api'
import { apiRequest, tokenStore } from './client'

describe('api client - integration (auth flow)', () => {
  beforeEach(() => {
    localStorage.clear()
    tokenStore.clear()
  })

  it('retries with refreshed token after 401 and returns parsed body', async () => {
    tokenStore.save({
      token: 'old-access',
      refreshToken: 'refresh-1',
    } as JwtAuthentication)

    const fetchMock = jest
      .fn()

      .mockResolvedValueOnce({ ok: false, status: 401, json: async () => ({}) } as Response)

      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ token: 'new-access', refreshToken: 'refresh-2' }),
      } as Response)

      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () => '{"id":42}',
      } as Response)
    global.fetch = fetchMock as unknown as typeof fetch

    const result = await apiRequest<{ id: number }>('/api/v1/workouts')

    expect(result).toEqual({ id: 42 })
    expect(fetchMock).toHaveBeenCalledTimes(3)

    const retryHeaders = new Headers(fetchMock.mock.calls[2][1].headers)
    expect(retryHeaders.get('Authorization')).toBe('Bearer new-access')
    expect(tokenStore.accessToken).toBe('new-access')
    expect(tokenStore.refreshToken).toBe('refresh-2')
  })

  it('dispatches auth:expired and throws ApiError(401) when refresh fails', async () => {
    tokenStore.save({
      token: 'old-access',
      refreshToken: 'stale-refresh',
    } as JwtAuthentication)

    const fetchMock = jest
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 401, json: async () => ({}) } as Response)
      .mockResolvedValueOnce({ ok: false, status: 401, json: async () => ({}) } as Response)
    global.fetch = fetchMock as unknown as typeof fetch

    const onExpired = jest.fn()
    window.addEventListener('auth:expired', onExpired)

    await expect(apiRequest('/api/v1/workouts')).rejects.toMatchObject({
      name: 'ApiError',
      status: 401,
    })

    expect(onExpired).toHaveBeenCalledTimes(1)
    window.removeEventListener('auth:expired', onExpired)
  })

  it('propagates server error message from JSON body', async () => {
    tokenStore.save({
      token: 'access',
      refreshToken: 'refresh',
    } as JwtAuthentication)

    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 409,
      json: async () => ({ message: 'Email exists' }),
    } as Response) as unknown as typeof fetch

    await expect(apiRequest('/api/v1/users/register', { method: 'POST' })).rejects.toMatchObject({
      status: 409,
      message: 'Email exists',
    })
  })
})
