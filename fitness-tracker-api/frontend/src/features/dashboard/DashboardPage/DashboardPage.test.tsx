import { screen } from '@testing-library/react'
import { useQuery } from '@/services/api/query'
import { translations } from '@/i18n/translations'
import { createQueryResult, renderWithProviders } from '@/test/utils'
import type { WorkoutResponse } from '@/types/api'
import { DashboardPage } from './DashboardPage'

jest.mock('@/services/api/query', () => ({
  useQuery: jest.fn(),
}))

const mockedUseQuery = jest.mocked(useQuery)

const workouts: WorkoutResponse[] = [
  {
    id: 1,
    type: 'CARDIO',
    durationMinutes: 30,
    caloriesBurned: 200,
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    type: 'STRENGTH',
    durationMinutes: 45,
    caloriesBurned: 300,
    createdAt: new Date().toISOString(),
  },
]

describe('DashboardPage', () => {
  beforeEach(() => {
    mockedUseQuery.mockReturnValue(
      createQueryResult(workouts) as ReturnType<typeof useQuery>,
    )
  })

  it('renders the page title and stat labels', () => {
    renderWithProviders(<DashboardPage />)

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: translations.ru.dashboard_title,
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(translations.ru.total_workouts_label),
    ).toBeInTheDocument()
    expect(
      screen.getByText(translations.ru.total_calories_label),
    ).toBeInTheDocument()
  })

  it('renders the recent workouts list', () => {
    renderWithProviders(<DashboardPage />)

    expect(
      screen.getByText(translations.ru.recent_workouts_title),
    ).toBeInTheDocument()
    expect(screen.getAllByText(translations.ru.type_cardio).length).toBeGreaterThan(0)
  })
})
