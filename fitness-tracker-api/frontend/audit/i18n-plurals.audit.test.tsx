import { screen } from '@testing-library/react'
import { useQuery } from '@/services/api/query'
import { createQueryResult, renderWithProviders } from '@/test/utils'
import type { WorkoutResponse } from '@/types/api'
import { DashboardPage } from '@/features/dashboard/DashboardPage'

jest.mock('@/services/api/query', () => ({
  useQuery: jest.fn(),
}))

const mockedUseQuery = jest.mocked(useQuery)

describe('audit: plural forms', () => {

  it('uses the singular day form for one active day', () => {
    const workouts: WorkoutResponse[] = [
      {
        id: 1,
        type: 'CARDIO',
        durationMinutes: 30,
        caloriesBurned: 200,
        createdAt: new Date().toISOString(),
      },
    ]
    mockedUseQuery.mockReturnValue(
      createQueryResult(workouts) as ReturnType<typeof useQuery>,
    )

    renderWithProviders(<DashboardPage />)

    const hint = screen.getByText(/дней с тренировками/)
    expect(hint.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      '1 день с тренировками',
    )
  })
})
