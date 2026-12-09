import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { tokenStore } from '@/services/api/client'
import { auth } from '../auth'

interface AuthContextValue {
  token: string | null
  isAuthenticated: boolean
  expired: boolean
  signIn: (email: string, password: string) => Promise<void>
  register: (username: string, email: string, password: string) => Promise<void>
  extendSession: () => Promise<boolean>
  signOut: () => void
  markExpired: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => tokenStore.accessToken)
  const [expired, setExpired] = useState(false)

  const syncToken = useCallback(() => {
    const next = tokenStore.accessToken
    setToken(next)
    if (next) setExpired(false)
  }, [])

  useEffect(() => {
    const handleExpired = () => setExpired(true)
    window.addEventListener('auth:expired', handleExpired)
    return () => window.removeEventListener('auth:expired', handleExpired)
  }, [])

  const signIn = useCallback(
    async (email: string, password: string) => {
      await auth.signIn(email, password)
      syncToken()
    },
    [syncToken],
  )

  const register = useCallback(
    async (username: string, email: string, password: string) => {
      await auth.register(username, email, password)
    },
    [],
  )

  const extendSession = useCallback(async () => {
    const ok = await auth.extendSession()
    syncToken()
    return ok
  }, [syncToken])

  const signOut = useCallback(() => {
    auth.signOut()
    setToken(null)
    setExpired(false)
  }, [])

  const markExpired = useCallback(() => setExpired(true), [])

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      isAuthenticated: Boolean(token),
      expired,
      signIn,
      register,
      extendSession,
      signOut,
      markExpired,
    }),
    [token, expired, signIn, register, extendSession, signOut, markExpired],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
