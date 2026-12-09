import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ApiError } from '@/services/api/client'
import { useAuth } from '@/features/auth/AuthContext'
import { translations } from '@/i18n/translations'
import { createAuthValue, renderWithProviders } from '@/test/utils'
import { LoginPage } from './LoginPage'

jest.mock('@/features/auth/AuthContext', () => ({
  useAuth: jest.fn(),
}))

const mockedUseAuth = jest.mocked(useAuth)

function mockGuestAuth(overrides = {}) {
  mockedUseAuth.mockReturnValue(
    createAuthValue({
      token: null,
      isAuthenticated: false,
      ...overrides,
    }) as ReturnType<typeof useAuth>,
  )
}

async function fillLogin(email: string, password: string) {
  const user = userEvent.setup()

  await user.type(screen.getByLabelText(translations.ru.email_label), email)
  await user.type(
    screen.getByLabelText(translations.ru.password_label),
    password,
  )
  await user.click(
    screen.getByRole('button', { name: translations.ru.login_btn }),
  )
}

async function switchToRegister() {
  const user = userEvent.setup()
  await user.click(
    screen.getByRole('tab', { name: translations.ru.register_tab }),
  )
  return user
}

describe('LoginPage', () => {
  beforeEach(() => {
    mockGuestAuth()
  })

  it('renders the login form', () => {
    renderWithProviders(<LoginPage />)

    expect(screen.getByLabelText(translations.ru.email_label)).toBeInTheDocument()
    expect(
      screen.getByLabelText(translations.ru.password_label),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: translations.ru.login_btn }),
    ).toBeInTheDocument()
  })

  it('switches to the registration form', async () => {
    renderWithProviders(<LoginPage />)
    await switchToRegister()

    expect(screen.getByLabelText(translations.ru.name_label)).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: translations.ru.register_btn }),
    ).toBeInTheDocument()
  })

  it('trims the email before signing in', async () => {
    const signIn = jest.fn().mockResolvedValue(undefined)
    mockGuestAuth({ signIn })
    renderWithProviders(<LoginPage />)

    await fillLogin('  alex@example.com  ', 'secret1')

    await waitFor(() => {
      expect(signIn).toHaveBeenCalledWith('alex@example.com', 'secret1')
    })
  })

  it('shows the API error message when login fails', async () => {
    const signIn = jest
      .fn()
      .mockRejectedValue(new ApiError(401, 'Invalid credentials'))
    mockGuestAuth({ signIn })
    renderWithProviders(<LoginPage />)

    await fillLogin('alex@example.com', 'wrong')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Invalid credentials',
    )
  })

  it('falls back to a generic message for non-API failures', async () => {
    const signIn = jest.fn().mockRejectedValue(new Error('network down'))
    mockGuestAuth({ signIn })
    renderWithProviders(<LoginPage />)

    await fillLogin('alex@example.com', 'secret1')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      translations.ru.server_error,
    )
  })

  it('rejects a registration password shorter than six characters', async () => {
    const register = jest.fn()
    mockGuestAuth({ register })
    renderWithProviders(<LoginPage />)

    const user = await switchToRegister()
    await user.type(screen.getByLabelText(translations.ru.name_label), 'Alex')
    await user.type(
      screen.getByLabelText(translations.ru.email_label),
      'alex@example.com',
    )
    await user.type(
      screen.getByLabelText(translations.ru.password_label),
      '12345',
    )
    await user.click(
      screen.getByRole('button', { name: translations.ru.register_btn }),
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      translations.ru.password_too_short,
    )
    expect(register).not.toHaveBeenCalled()
  })

  it('returns to the login tab after a successful registration', async () => {
    const register = jest.fn().mockResolvedValue(undefined)
    mockGuestAuth({ register })
    renderWithProviders(<LoginPage />)

    const user = await switchToRegister()
    await user.type(screen.getByLabelText(translations.ru.name_label), 'Alex')
    await user.type(
      screen.getByLabelText(translations.ru.email_label),
      'alex@example.com',
    )
    await user.type(
      screen.getByLabelText(translations.ru.password_label),
      'secret1',
    )
    await user.click(
      screen.getByRole('button', { name: translations.ru.register_btn }),
    )

    await waitFor(() => {
      expect(register).toHaveBeenCalledWith(
        'Alex',
        'alex@example.com',
        'secret1',
      )
    })
    expect(
      await screen.findByText(translations.ru.register_success),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('tab', { name: translations.ru.login_tab }),
    ).toHaveAttribute('aria-selected', 'true')
  })

  it('does not keep the registration password in memory after success', async () => {
    const register = jest.fn().mockResolvedValue(undefined)
    mockGuestAuth({ register })
    renderWithProviders(<LoginPage />)

    const user = await switchToRegister()
    await user.type(screen.getByLabelText(translations.ru.name_label), 'Alex')
    await user.type(
      screen.getByLabelText(translations.ru.email_label),
      'alex@example.com',
    )
    await user.type(
      screen.getByLabelText(translations.ru.password_label),
      'secret1',
    )
    await user.click(
      screen.getByRole('button', { name: translations.ru.register_btn }),
    )
    await screen.findByText(translations.ru.register_success)

    await user.click(
      screen.getByRole('tab', { name: translations.ru.register_tab }),
    )

    expect(
      screen.getByLabelText(translations.ru.password_label),
    ).toHaveValue('')
    expect(
      screen.getByLabelText(translations.ru.name_label),
    ).toHaveValue('')
  })
})
