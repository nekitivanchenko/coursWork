import { render, screen } from '@testing-library/react'
import { AuthProvider, useAuth } from './AuthContext'

function Consumer() {
  const { isAuthenticated } = useAuth()

  return <span>{isAuthenticated ? 'auth' : 'guest'}</span>
}

describe('AuthContext', () => {
  it('treats a visitor without a token as unauthenticated', () => {
    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>,
    )

    expect(screen.getByText('guest')).toBeInTheDocument()
  })

  it('restores an authenticated session from the token store', () => {
    localStorage.setItem('token', 'stored-token')

    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>,
    )

    expect(screen.getByText('auth')).toBeInTheDocument()
  })

  it('throws when used outside of the provider', () => {
    const consoleError = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {})

    expect(() => render(<Consumer />)).toThrow(
      'useAuth must be used within AuthProvider',
    )

    consoleError.mockRestore()
  })
})
