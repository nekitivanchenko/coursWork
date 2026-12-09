import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useAuth } from '@/features/auth/AuthContext'
import { translations } from '@/i18n/translations'
import { createAuthValue, renderWithProviders } from '@/test/utils'
import { LoginPage } from '@/features/auth/LoginPage'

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

async function goToRegister() {
  const user = userEvent.setup()
  await user.click(
    screen.getByRole('tab', { name: translations.ru.register_tab }),
  )
  return user
}

describe('audit: LoginPage registration validation', () => {
  beforeEach(() => {
    mockGuestAuth()
  })

  it('does not submit a whitespace-only username', async () => {
    const register = jest.fn().mockResolvedValue(undefined)
    mockGuestAuth({ register })
    renderWithProviders(<LoginPage />)

    const user = await goToRegister()
    await user.type(screen.getByLabelText(translations.ru.name_label), '   ')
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

    expect(register).not.toHaveBeenCalled()
  })

  it('does not accept a password made only of spaces', async () => {
    const register = jest.fn().mockResolvedValue(undefined)
    mockGuestAuth({ register })
    renderWithProviders(<LoginPage />)

    const user = await goToRegister()
    await user.type(screen.getByLabelText(translations.ru.name_label), 'Alex')
    await user.type(
      screen.getByLabelText(translations.ru.email_label),
      'alex@example.com',
    )
    await user.type(
      screen.getByLabelText(translations.ru.password_label),
      '      ',
    )
    await user.click(
      screen.getByRole('button', { name: translations.ru.register_btn }),
    )

    expect(register).not.toHaveBeenCalled()
  })
})
