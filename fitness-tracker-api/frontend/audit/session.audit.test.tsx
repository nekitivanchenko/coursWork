import { screen } from '@testing-library/react'
import { useAuth } from '@/features/auth/AuthContext'
import { createAuthValue, renderWithProviders } from '@/test/utils'
import { SessionWatcher } from '@/components/common/SessionWatcher'

jest.mock('@/features/auth/AuthContext', () => ({
  useAuth: jest.fn(),
}))

const mockedUseAuth = jest.mocked(useAuth)

describe('audit: SessionWatcher expiry dialog', () => {

  it('moves focus into the expiry dialog', () => {
    mockedUseAuth.mockReturnValue(
      createAuthValue({
        token: null,
        isAuthenticated: false,
        expired: true,
      }) as ReturnType<typeof useAuth>,
    )

    renderWithProviders(<SessionWatcher />)

    const dialog = screen.getByRole('alertdialog')
    expect(dialog.contains(document.activeElement)).toBe(true)
  })
})
