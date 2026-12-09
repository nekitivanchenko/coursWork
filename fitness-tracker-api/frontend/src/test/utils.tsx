import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { ToastProvider } from '@/components/common/ToastProvider'
import { I18nProvider } from '@/i18n/I18nProvider'

interface RenderOptions {
  route?: string
}

export function renderWithProviders(ui: ReactElement, options: RenderOptions = {}) {
  return render(
    <MemoryRouter initialEntries={[options.route ?? '/']}>
      <I18nProvider>
        <ToastProvider>{ui}</ToastProvider>
      </I18nProvider>
    </MemoryRouter>,
  )
}

export function createQueryResult<T>(data: T | undefined, overrides = {}) {
  return {
    data,
    error: null,
    status: data === undefined ? 'loading' : 'success',
    isFetching: false,
    isLoading: data === undefined,
    refetch: jest.fn().mockResolvedValue(true),
    ...overrides,
  }
}

export function createAuthValue(overrides = {}) {
  return {
    token: 'test-token',
    isAuthenticated: true,
    expired: false,
    signIn: jest.fn().mockResolvedValue(undefined),
    register: jest.fn().mockResolvedValue(undefined),
    extendSession: jest.fn().mockResolvedValue(true),
    signOut: jest.fn(),
    markExpired: jest.fn(),
    ...overrides,
  }
}
