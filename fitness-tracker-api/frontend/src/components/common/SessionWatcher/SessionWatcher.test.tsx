import { act, fireEvent, screen } from '@testing-library/react'
import { useAuth } from '@/features/auth/AuthContext'
import { translations } from '@/i18n/translations'
import { createAuthValue, renderWithProviders } from '@/test/utils'
import { SessionWatcher } from './SessionWatcher'

jest.mock('@/features/auth/AuthContext', () => ({
  useAuth: jest.fn(),
}))

const mockedUseAuth = jest.mocked(useAuth)

function tokenExpiringIn(milliseconds: number): string {
  const exp = Math.floor((Date.now() + milliseconds) / 1000)
  return `header.${btoa(JSON.stringify({ sub: 'alex@example.com', exp }))}.sig`
}

function authWith(overrides = {}) {
  return createAuthValue(overrides) as ReturnType<typeof useAuth>
}

describe('SessionWatcher', () => {
  afterEach(() => {
    jest.useRealTimers()
  })

  it('renders nothing while the session is valid and far from expiry', () => {
    mockedUseAuth.mockReturnValue(authWith({ token: null, expired: false }))

    renderWithProviders(<SessionWatcher />)

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  })

  it('shows the expiry dialog when the session has expired', () => {
    mockedUseAuth.mockReturnValue(authWith({ token: null, expired: true }))

    renderWithProviders(<SessionWatcher />)

    expect(screen.getByRole('alertdialog')).toBeInTheDocument()
    expect(
      screen.getByText(translations.ru.session_expired_title),
    ).toBeInTheDocument()
  })

  it('signs the user out from the expiry dialog', () => {
    const signOut = jest.fn()
    mockedUseAuth.mockReturnValue(
      authWith({ token: null, expired: true, signOut }),
    )

    renderWithProviders(<SessionWatcher />)
    fireEvent.click(
      screen.getByRole('button', { name: translations.ru.close_btn }),
    )

    expect(signOut).toHaveBeenCalledTimes(1)
  })

  it('warns immediately when less than five minutes are left', () => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2026-01-01T12:00:00Z'))

    mockedUseAuth.mockReturnValue(
      authWith({ token: tokenExpiringIn(4 * 60 * 1000) }),
    )

    renderWithProviders(<SessionWatcher />)

    expect(
      screen.getByText(translations.ru.session_warning_title),
    ).toBeInTheDocument()
    expect(
      screen.getByText(translations.ru.session_warning_msg),
    ).toBeInTheDocument()
  })

  it('warns five minutes before a longer session expires', () => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2026-01-01T12:00:00Z'))

    mockedUseAuth.mockReturnValue(
      authWith({ token: tokenExpiringIn(10 * 60 * 1000) }),
    )

    renderWithProviders(<SessionWatcher />)

    expect(
      screen.queryByText(translations.ru.session_warning_title),
    ).not.toBeInTheDocument()

    act(() => {
      jest.advanceTimersByTime(5 * 60 * 1000)
    })

    expect(
      screen.getByText(translations.ru.session_warning_title),
    ).toBeInTheDocument()
  })

  it('confirms a successful extension', async () => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2026-01-01T12:00:00Z'))

    const extendSession = jest.fn().mockResolvedValue(true)
    mockedUseAuth.mockReturnValue(
      authWith({
        token: tokenExpiringIn(4 * 60 * 1000),
        extendSession,
      }),
    )

    renderWithProviders(<SessionWatcher />)

    fireEvent.click(
      screen.getByRole('button', {
        name: translations.ru.extend_session,
      }),
    )
    await act(async () => {})

    expect(extendSession).toHaveBeenCalledTimes(1)
    expect(
      screen.getByText(translations.ru.session_extended_msg),
    ).toBeInTheDocument()
  })

  it('tells the user when the session could not be extended', async () => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2026-01-01T12:00:00Z'))

    const extendSession = jest.fn().mockResolvedValue(false)
    mockedUseAuth.mockReturnValue(
      authWith({
        token: tokenExpiringIn(4 * 60 * 1000),
        extendSession,
      }),
    )

    renderWithProviders(<SessionWatcher />)

    fireEvent.click(
      screen.getByRole('button', {
        name: translations.ru.extend_session,
      }),
    )
    await act(async () => {})

    expect(extendSession).toHaveBeenCalledTimes(1)
    expect(
      screen.getByText(translations.ru.session_extend_error),
    ).toBeInTheDocument()
  })

  it('marks the session expired when the expiry refresh fails', async () => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2026-01-01T12:00:00Z'))

    const extendSession = jest.fn().mockResolvedValue(false)
    const markExpired = jest.fn()
    mockedUseAuth.mockReturnValue(
      authWith({
        token: tokenExpiringIn(60 * 1000),
        extendSession,
        markExpired,
      }),
    )

    renderWithProviders(<SessionWatcher />)

    await act(async () => {
      jest.advanceTimersByTime(60 * 1000)
    })

    expect(extendSession).toHaveBeenCalled()
    expect(markExpired).toHaveBeenCalledTimes(1)
  })
})
