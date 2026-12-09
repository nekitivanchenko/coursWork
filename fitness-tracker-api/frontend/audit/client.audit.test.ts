import { apiRequest, refreshTokens, tokenStore } from '@/services/api/client'

const fetchMock = jest.fn()

beforeEach(() => {
  fetchMock.mockReset()
  global.fetch = fetchMock as unknown as typeof fetch
})

describe('audit: API session lifecycle', () => {
  it('stores the rotated token after a successful refresh', async () => {
    localStorage.setItem('token', 'stale-token')
    localStorage.setItem('refreshToken', 'refresh-1')
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ token: 'fresh-token', refreshToken: 'refresh-2' }),
    })

    await expect(refreshTokens()).resolves.toBe('fresh-token')

    expect(tokenStore.accessToken).toBe('fresh-token')
    expect(tokenStore.refreshToken).toBe('refresh-2')
  })

  it('shares one refresh request between parallel 401 responses', async () => {
    localStorage.setItem('token', 'stale-token')
    localStorage.setItem('refreshToken', 'refresh-1')

    let resolveRequest!: (value: unknown) => void
    fetchMock.mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve
      }),
    )

    const first = refreshTokens()
    const second = refreshTokens()

    expect(fetchMock).toHaveBeenCalledTimes(1)
    resolveRequest({
      ok: true,
      json: async () => ({ token: 'fresh-token' }),
    })

    await expect(first).resolves.toBe('fresh-token')
    await expect(second).resolves.toBe('fresh-token')
  })

  it('clears stale tokens when the refresh request is rejected', async () => {
    localStorage.setItem('token', 'expired-token')
    localStorage.setItem('refreshToken', 'revoked-refresh-token')
    fetchMock.mockResolvedValue({ ok: false })

    await expect(refreshTokens()).resolves.toBeNull()

    expect(tokenStore.accessToken).toBeNull()
    expect(tokenStore.refreshToken).toBeNull()
  })

  it('emits auth:expired when a 401 cannot be recovered', async () => {
    localStorage.setItem('token', 'expired-token')
    fetchMock.mockResolvedValue({ ok: false, status: 401 })
    const onExpired = jest.fn()
    window.addEventListener('auth:expired', onExpired)

    await expect(apiRequest('/api/v1/workouts')).rejects.toMatchObject({
      status: 401,
    })

    expect(onExpired).toHaveBeenCalledTimes(1)
    window.removeEventListener('auth:expired', onExpired)
  })

  it('returns undefined for a 204 response', async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 204 })

    await expect(apiRequest('/api/v1/workouts/1')).resolves.toBeUndefined()
  })
})
