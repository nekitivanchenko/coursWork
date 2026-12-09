import { act, fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { apiRequest } from '@/services/api/client'
import { useQuery } from '@/services/api/query'
import { translations } from '@/i18n/translations'
import { createQueryResult, renderWithProviders } from '@/test/utils'
import type { WorkoutResponse } from '@/types/api'
import { WorkoutsPage } from '@/features/workouts/WorkoutsPage'

jest.mock('@/services/api/client', () => ({
  ...jest.requireActual('@/services/api/client'),
  apiRequest: jest.fn(),
}))

jest.mock('@/services/api/query', () => ({
  useQuery: jest.fn(),
}))

const mockedUseQuery = jest.mocked(useQuery)
const mockedApiRequest = jest.mocked(apiRequest)

const workouts: WorkoutResponse[] = [
  {
    id: 1,
    type: 'STRENGTH',
    durationMinutes: 45,
    caloriesBurned: 300,
    createdAt: new Date().toISOString(),
  },
]

function openNewWorkoutForm() {
  fireEvent.click(
    screen.getByRole('button', { name: translations.ru.add_btn }),
  )
}

function submitForm() {
  fireEvent.submit(document.getElementById('workout-form') as HTMLFormElement)
}

describe('audit: WorkoutsPage', () => {
  beforeEach(() => {
    mockedApiRequest.mockReset()
    mockedUseQuery.mockReturnValue(
      createQueryResult(workouts) as ReturnType<typeof useQuery>,
    )
  })

  it('rejects a fractional duration instead of silently truncating it', async () => {
    const user = userEvent.setup()
    mockedApiRequest.mockResolvedValue(undefined)

    renderWithProviders(<WorkoutsPage />)
    openNewWorkoutForm()

    await user.type(
      screen.getByLabelText(translations.ru.duration_label),
      '1.5',
    )
    await user.type(
      screen.getByLabelText(translations.ru.calories_label),
      '100',
    )
    submitForm()
    await act(async () => {})

    expect(mockedApiRequest).not.toHaveBeenCalled()
  })

  it('does not misread exponent notation as a single minute', async () => {
    mockedApiRequest.mockResolvedValue(undefined)
    renderWithProviders(<WorkoutsPage />)
    openNewWorkoutForm()

    const duration = screen.getByLabelText(translations.ru.duration_label)
    fireEvent.change(duration, { target: { value: '1e3' } })
    fireEvent.change(
      screen.getByLabelText(translations.ru.calories_label),
      { target: { value: '100' } },
    )
    submitForm()
    await act(async () => {})

    const posted = mockedApiRequest.mock.calls[0]?.[1]?.body as
      | { durationMinutes?: number }
      | undefined
    expect(posted?.durationMinutes).toBe(1000)
  })
})
