import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { useAuth } from '@/features/auth/AuthContext'
import { translations } from '@/i18n/translations'
import { createAuthValue, renderWithProviders } from '@/test/utils'
import { Layout } from './Layout'

jest.mock('@/features/auth/AuthContext', () => ({
  useAuth: jest.fn(),
}))

const mockedUseAuth = jest.mocked(useAuth)

function tokenFor(subject: string, expiresInSeconds = 3600): string {
  const exp = Math.floor(Date.now() / 1000) + expiresInSeconds
  return `header.${btoa(JSON.stringify({ sub: subject, exp }))}.sig`
}

function renderLayout(
  route = '/dashboard',
  authOverrides: Record<string, unknown> = {},
) {
  mockedUseAuth.mockReturnValue(
    createAuthValue({ token: null, ...authOverrides }) as ReturnType<
      typeof useAuth
    >,
  )

  return renderWithProviders(
    <Routes>
      <Route path="/" element={<div>Login page</div>} />
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<div>Dashboard content</div>} />
        <Route path="/workouts" element={<div>Workouts content</div>} />
      </Route>
    </Routes>,
    { route },
  )
}

describe('Layout', () => {
  it('renders the active route inside the shell', () => {
    renderLayout()

    expect(screen.getByText('Dashboard content')).toBeInTheDocument()
  })

  it('renders navigation links for desktop and mobile', () => {
    renderLayout()

    expect(
      screen.getAllByRole('link', {
        name: translations.ru.nav_workouts,
      }),
    ).toHaveLength(2)
    expect(
      screen.getAllByRole('link', { name: translations.ru.nav_media }),
    ).toHaveLength(2)
  })

  it('highlights the current navigation item', () => {
    renderLayout('/workouts')

    const [desktopLink] = screen.getAllByRole('link', {
      name: translations.ru.nav_workouts,
    })

    expect(desktopLink).toHaveClass('navLinkActive')
  })

  it('shows the user initial and email from the token subject', () => {
    renderLayout('/dashboard', {
      token: tokenFor('zoe@example.com'),
      isAuthenticated: true,
    })

    expect(screen.getByText('zoe@example.com')).toBeInTheDocument()
    expect(screen.getByText('Z')).toBeInTheDocument()
  })

  it('signs out and returns to the login page', async () => {
    const signOut = jest.fn()
    const user = userEvent.setup()
    renderLayout('/dashboard', { signOut })

    const [desktopLogout] = screen.getAllByRole('button', {
      name: translations.ru.logout_btn,
    })
    await user.click(desktopLogout)

    expect(signOut).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Login page')).toBeInTheDocument()
  })
})
