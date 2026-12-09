import { screen } from '@testing-library/react'
import { useAuth } from '@/features/auth/AuthContext'
import { useQuery } from '@/services/api/query'
import { translations } from '@/i18n/translations'
import {
  createAuthValue,
  createQueryResult,
  renderWithProviders,
} from '@/test/utils'
import type { UserResponse, WorkoutResponse } from '@/types/api'
import { ProfilePage } from './ProfilePage'

jest.mock('@/features/auth/AuthContext', () => ({
  useAuth: jest.fn(),
}))

jest.mock('@/services/api/query', () => ({
  useQuery: jest.fn(),
}))

const mockedUseAuth = jest.mocked(useAuth)
const mockedUseQuery = jest.mocked(useQuery)

const user: UserResponse = {
  id: 1,
  username: 'Alex',
  email: 'alex@example.com',
  role: 'USER',
}

const workouts: WorkoutResponse[] = [
  {
    id: 1,
    type: 'CARDIO',
    durationMinutes: 30,
    caloriesBurned: 200,
    createdAt: new Date().toISOString(),
  },
]

function storeTokenFor(subject: string) {
  localStorage.setItem(
    'token',
    `header.${btoa(JSON.stringify({ sub: subject }))}.sig`,
  )
}

describe('ProfilePage', () => {
  beforeEach(() => {
    storeTokenFor('alex@example.com')
    mockedUseAuth.mockReturnValue(
      createAuthValue() as ReturnType<typeof useAuth>,
    )
    mockedUseQuery.mockImplementation(((key: string) => {
      if (key === 'users') return createQueryResult([user])
      return createQueryResult(workouts)
    }) as typeof useQuery)
  })

  it('renders the identity card and account information', () => {
    renderWithProviders(<ProfilePage />)

    expect(screen.getByText('Alex')).toBeInTheDocument()
    expect(
      screen.getAllByText('alex@example.com').length,
    ).toBeGreaterThan(0)
    expect(
      screen.getByText(translations.ru.account_info),
    ).toBeInTheDocument()
  })

  it('renders workout statistics', () => {
    renderWithProviders(<ProfilePage />)

    expect(
      screen.getByText(translations.ru.total_workouts_label),
    ).toBeInTheDocument()
    expect(
      screen.getByText(translations.ru.total_calories_stats_label),
    ).toBeInTheDocument()
  })

  it('does not fall back to another account when the token subject is unknown', () => {
    storeTokenFor('nobody@example.com')

    renderWithProviders(<ProfilePage />)

    expect(screen.queryByText('Alex')).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: translations.ru.delete_account }),
    ).toBeDisabled()
  })

  it('shows the admin badge for administrators', () => {
    mockedUseQuery.mockImplementation(((key: string) => {
      if (key === 'users') {
        return createQueryResult([{ ...user, role: 'ADMIN' }])
      }
      return createQueryResult(workouts)
    }) as typeof useQuery)

    renderWithProviders(<ProfilePage />)

    expect(
      screen.getAllByText(translations.ru.admin_badge).length,
    ).toBeGreaterThan(0)
  })
})
