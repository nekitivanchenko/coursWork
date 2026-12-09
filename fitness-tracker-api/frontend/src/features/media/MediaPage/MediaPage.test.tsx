import { screen } from '@testing-library/react'
import { useQuery } from '@/services/api/query'
import { translations } from '@/i18n/translations'
import { createQueryResult, renderWithProviders } from '@/test/utils'
import type { ProgressMediaResponse } from '@/types/api'
import { MediaPage } from './MediaPage'

jest.mock('@/services/api/query', () => ({
  useQuery: jest.fn(),
}))

const mockedUseQuery = jest.mocked(useQuery)

const media: ProgressMediaResponse[] = [
  {
    id: 1,
    userId: 1,
    workoutId: null,
    fileName: 'photo.png',
    fileSize: 1024,
    uploadedAt: new Date().toISOString(),
    downloadUrl: '/api/v1/media/1/download',
  },
]

describe('MediaPage', () => {
  it('renders the header and upload zone', () => {
    mockedUseQuery.mockReturnValue(
      createQueryResult(media) as ReturnType<typeof useQuery>,
    )

    renderWithProviders(<MediaPage />)

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: translations.ru.media_title,
      }),
    ).toBeInTheDocument()
    expect(screen.getByText(translations.ru.drop_title)).toBeInTheDocument()
  })

  it('renders an empty state when there are no files', () => {
    mockedUseQuery.mockReturnValue(
      createQueryResult([]) as ReturnType<typeof useQuery>,
    )

    renderWithProviders(<MediaPage />)

    expect(screen.getByText(translations.ru.no_files)).toBeInTheDocument()
  })
})
