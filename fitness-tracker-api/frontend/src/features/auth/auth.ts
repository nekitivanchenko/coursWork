import { apiRequest, refreshTokens, tokenStore } from '@/services/api/client'
import type { JwtAuthentication } from '@/types/api'

export const auth = {
  isAuthenticated(): boolean {
    return Boolean(tokenStore.accessToken)
  },

  async signIn(email: string, password: string): Promise<void> {
    const tokens = await apiRequest<JwtAuthentication>(
      '/api/v1/users/auth/sign-in',
      { method: 'POST', body: { email, password } },
    )
    tokenStore.save(tokens)
  },

  async register(username: string, email: string, password: string): Promise<void> {
    await apiRequest('/api/v1/users/register', {
      method: 'POST',
      body: { username, email, password },
    })
  },

  async extendSession(): Promise<boolean> {
    const token = await refreshTokens()
    return Boolean(token)
  },

  signOut(): void {
    tokenStore.clear()
  },
}
