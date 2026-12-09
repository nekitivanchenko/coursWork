import { fireEvent, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { apiRequest } from '@/services/api/client'
import { useQuery } from '@/services/api/query'
import { translations } from '@/i18n/translations'
import { createQueryResult, renderWithProviders } from '@/test/utils'
import type { WorkoutResponse } from '@/types/api'
import { WorkoutsPage } from './WorkoutsPage'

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

describe('WorkoutsPage', () => {
  beforeEach(() => {
    mockedApiRequest.mockReset()
    mockedUseQuery.mockReturnValue(
      createQueryResult(workouts) as ReturnType<typeof useQuery>,
    )
  })

  it('renders the header, search and workout list', () => {
    renderWithProviders(<WorkoutsPage />)

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: translations.ru.workouts_title,
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByPlaceholderText(translations.ru.search_placeholder),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', {
        level: 3,
        name: translations.ru.type_strength,
      }),
    ).toBeInTheDocument()
  })

  it('renders an empty state when there are no workouts', () => {
    mockedUseQuery.mockReturnValue(
      createQueryResult([]) as ReturnType<typeof useQuery>,
    )

    renderWithProviders(<WorkoutsPage />)

    expect(screen.getByText(translations.ru.no_workouts)).toBeInTheDocument()
  })

  it('keeps focus while typing into the new workout form', async () => {
    const user = userEvent.setup()
    renderWithProviders(<WorkoutsPage />)

    openNewWorkoutForm()

    const duration = screen.getByLabelText(translations.ru.duration_label)
    await user.click(duration)
    await user.type(duration, '45')

    expect(duration).toHaveValue(45)
    expect(duration).toHaveFocus()
  })

  it('rejects a workout whose duration is not positive', async () => {
    const user = userEvent.setup()
    renderWithProviders(<WorkoutsPage />)

    openNewWorkoutForm()

    await user.type(
      screen.getByLabelText(translations.ru.duration_label),
      '0',
    )
    await user.type(
      screen.getByLabelText(translations.ru.calories_label),
      '100',
    )
    submitForm()

    expect(
      await screen.findByText(translations.ru.min_duration_error),
    ).toBeInTheDocument()
    expect(mockedApiRequest).not.toHaveBeenCalled()
  })

  it('rejects a workout whose calories are not positive', async () => {
    const user = userEvent.setup()
    renderWithProviders(<WorkoutsPage />)

    openNewWorkoutForm()

    await user.type(
      screen.getByLabelText(translations.ru.duration_label),
      '30',
    )
    submitForm()

    expect(
      await screen.findByText(translations.ru.min_calories_error),
    ).toBeInTheDocument()
    expect(mockedApiRequest).not.toHaveBeenCalled()
  })

  it('posts the trimmed numeric workout payload', async () => {
    const user = userEvent.setup()
    mockedApiRequest.mockResolvedValue(undefined)
    renderWithProviders(<WorkoutsPage />)

    openNewWorkoutForm()

    await user.type(
      screen.getByLabelText(translations.ru.duration_label),
      '30',
    )
    await user.type(
      screen.getByLabelText(translations.ru.calories_label),
      '250',
    )
    submitForm()

    await waitFor(() => {
      expect(mockedApiRequest).toHaveBeenCalledWith('/api/v1/workouts', {
        method: 'POST',
        body: {
          type: 'CARDIO',
          durationMinutes: 30,
          caloriesBurned: 250,
        },
      })
    })

    expect(
      await screen.findByText(translations.ru.save_success),
    ).toBeInTheDocument()
  })

  it('shows an error card and retries a failed load', async () => {
    const refetch = jest.fn().mockResolvedValue(true)
    mockedUseQuery.mockReturnValue(
      createQueryResult(undefined, {
        error: new Error('boom'),
        status: 'error',
        isLoading: false,
        refetch,
      }) as ReturnType<typeof useQuery>,
    )
    const user = userEvent.setup()

    renderWithProviders(<WorkoutsPage />)

    expect(
      screen.getByText(translations.ru.something_went_wrong),
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: translations.ru.retry_btn }),
    )

    expect(refetch).toHaveBeenCalledTimes(1)
  })
})
