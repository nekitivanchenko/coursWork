import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router-dom'
import { useAuth } from '@/features/auth/AuthContext'
import { createAuthValue, renderWithProviders } from '@/test/utils'
import { ProtectedRoute } from './ProtectedRoute'

jest.mock('@/features/auth/AuthContext', () => ({
  useAuth: jest.fn(),
}))

const mockedUseAuth = jest.mocked(useAuth)

function renderProtectedRoute() {
  return renderWithProviders(
    <Routes>
      <Route path="/" element={<div>Login page</div>} />
      <Route element={<ProtectedRoute />}>
        <Route path="/private" element={<div>Secret area</div>} />
      </Route>
    </Routes>,
    { route: '/private' },
  )
}

describe('ProtectedRoute', () => {
  it('redirects unauthenticated visitors to the login page', () => {
    mockedUseAuth.mockReturnValue(
      createAuthValue({ isAuthenticated: false }) as ReturnType<typeof useAuth>,
    )

    renderProtectedRoute()

    expect(screen.getByText('Login page')).toBeInTheDocument()
    expect(screen.queryByText('Secret area')).not.toBeInTheDocument()
  })

  it('renders the outlet for authenticated visitors', () => {
    mockedUseAuth.mockReturnValue(
      createAuthValue({ isAuthenticated: true }) as ReturnType<typeof useAuth>,
    )

    renderProtectedRoute()

    expect(screen.getByText('Secret area')).toBeInTheDocument()
  })
})
