import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import { apiBlob, apiRequest } from '@/services/api/client'
import { useQuery } from '@/services/api/query'
import { translations } from '@/i18n/translations'
import { createQueryResult, renderWithProviders } from '@/test/utils'
import type { ProgressMediaResponse } from '@/types/api'
import { MediaPage } from '@/features/media/MediaPage'

jest.mock('@/services/api/client', () => ({
  ...jest.requireActual('@/services/api/client'),
  apiRequest: jest.fn(),
  apiBlob: jest.fn(),
}))

jest.mock('@/services/api/query', () => ({
  useQuery: jest.fn(),
}))

const mockedUseQuery = jest.mocked(useQuery)
const mockedApiRequest = jest.mocked(apiRequest)
const mockedApiBlob = jest.mocked(apiBlob)

const MAX_SIZE = 10 * 1024 * 1024

function mediaItem(
  overrides: Partial<ProgressMediaResponse> = {},
): ProgressMediaResponse {
  return {
    id: 1,
    userId: 1,
    workoutId: null,
    fileName: 'photo.png',
    fileSize: 1024,
    uploadedAt: new Date().toISOString(),
    downloadUrl: '/api/v1/media/1/download',
    ...overrides,
  }
}

function dropzone(): HTMLElement {
  return screen.getByText(translations.ru.drop_title).parentElement as HTMLElement
}

function dropFile(file: File) {
  fireEvent.drop(dropzone(), { dataTransfer: { files: [file] } })
}

function clickUpload() {
  fireEvent.click(
    screen.getByRole('button', { name: translations.ru.upload_btn }),
  )
}

describe('audit: MediaPage', () => {
  beforeAll(() => {
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: jest.fn(() => 'blob:audit-preview'),
    })
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: jest.fn(),
    })
  })

  beforeEach(() => {
    mockedUseQuery.mockReturnValue(
      createQueryResult([]) as ReturnType<typeof useQuery>,
    )
    mockedApiRequest.mockReset()
    mockedApiBlob.mockReset()
    mockedApiBlob.mockResolvedValue(new Blob(['preview']))
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('rejects a dropped file larger than the advertised 10 MB limit', async () => {
    mockedApiRequest.mockResolvedValue(undefined)
    renderWithProviders(<MediaPage />)
    await act(async () => {})

    const big = new File(['x'], 'huge.png', { type: 'image/png' })
    Object.defineProperty(big, 'size', { value: MAX_SIZE + 1 })

    dropFile(big)
    clickUpload()
    await act(async () => {})

    expect(mockedApiRequest).not.toHaveBeenCalled()
  })

  it('rejects a dropped file that is not an image or video', async () => {
    mockedApiRequest.mockResolvedValue(undefined)
    renderWithProviders(<MediaPage />)
    await act(async () => {})

    dropFile(
      new File(['MZ'], 'malware.exe', { type: 'application/octet-stream' }),
    )
    clickUpload()
    await act(async () => {})

    expect(mockedApiRequest).not.toHaveBeenCalled()
  })

  it('uses the singular file count for a single file', async () => {
    mockedUseQuery.mockReturnValue(
      createQueryResult([
        mediaItem({ fileName: 'report.pdf', downloadUrl: '/report.pdf' }),
      ]) as ReturnType<typeof useQuery>,
    )

    renderWithProviders(<MediaPage />)
    await act(async () => {})

    const badge = screen.getByText(/файлов/)
    expect(badge.textContent?.replace(/\s+/g, ' ').trim()).toBe('1 файл')
  })

  it('moves focus inside the preview dialog when it opens', async () => {
    mockedUseQuery.mockReturnValue(
      createQueryResult([mediaItem()]) as ReturnType<typeof useQuery>,
    )

    renderWithProviders(<MediaPage />)

    const open = await screen.findByRole('button', {
      name: `${translations.ru.zoom_btn}: photo.png`,
    })
    fireEvent.click(open)

    const dialog = screen.getByRole('dialog', { name: 'photo.png' })
    expect(dialog.contains(document.activeElement)).toBe(true)
  })

  it('downloads from the URL returned by the API', async () => {
    const item = mediaItem({ downloadUrl: '/api/v1/media/1/signed-url' })
    mockedUseQuery.mockReturnValue(
      createQueryResult([item]) as ReturnType<typeof useQuery>,
    )
    jest
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {})

    renderWithProviders(<MediaPage />)
    await screen.findByRole('button', {
      name: `${translations.ru.zoom_btn}: photo.png`,
    })

    fireEvent.click(
      screen.getByRole('button', {
        name: `${translations.ru.download_btn}: photo.png`,
      }),
    )

    await waitFor(() => {
      expect(mockedApiBlob).toHaveBeenCalledWith(
        '/api/v1/media/1/signed-url',
      )
    })
  })
})
