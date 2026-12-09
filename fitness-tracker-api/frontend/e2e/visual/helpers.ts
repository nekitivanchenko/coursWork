import { expect, type Page } from '@playwright/test'

export const FIXED_TIME = new Date('2026-06-15T09:00:00+03:00')

const TOKEN_SUBJECT = 'alex@example.com'

interface MediaItem {
  id: number
  userId: number
  workoutId: number | null
  fileName: string
  fileSize: number
  uploadedAt: string
  downloadUrl: string
}

const users = [
  {
    id: 1,
    username: 'Alex Morgan',
    email: TOKEN_SUBJECT,
    role: 'USER',
  },
]

const workouts = [
  {
    id: 4,
    type: 'STRENGTH',
    durationMinutes: 45,
    caloriesBurned: 320,
    createdAt: '2026-06-15T09:30:00+03:00',
  },
  {
    id: 3,
    type: 'RUNNING',
    durationMinutes: 32,
    caloriesBurned: 280,
    createdAt: '2026-06-14T18:10:00+03:00',
  },
  {
    id: 2,
    type: 'YOGA',
    durationMinutes: 50,
    caloriesBurned: 150,
    createdAt: '2026-06-13T07:45:00+03:00',
  },
  {
    id: 1,
    type: 'CYCLING',
    durationMinutes: 70,
    caloriesBurned: 540,
    createdAt: '2026-06-11T17:00:00+03:00',
  },
]

const media: MediaItem[] = [
  {
    id: 1,
    userId: 1,
    workoutId: null,
    fileName: 'progress-front.png',
    fileSize: 245_760,
    uploadedAt: '2026-06-14T10:00:00+03:00',
    downloadUrl: '/api/v1/media/1/download',
  },
  {
    id: 2,
    userId: 1,
    workoutId: 2,
    fileName: 'progress-side.png',
    fileSize: 189_440,
    uploadedAt: '2026-06-12T08:20:00+03:00',
    downloadUrl: '/api/v1/media/2/download',
  },
]

function createToken(): string {
  const exp = Math.floor(FIXED_TIME.getTime() / 1000) + 4 * 60 * 60
  const payload = Buffer.from(
    JSON.stringify({ sub: TOKEN_SUBJECT, exp }),
  ).toString('base64')
  return `header.${payload}.signature`
}

function previewSvg(from: string, to: string, label: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="800" viewBox="0 0 640 800">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${from}" />
        <stop offset="1" stop-color="${to}" />
      </linearGradient>
    </defs>
    <rect width="640" height="800" fill="url(#bg)" />
    <circle cx="470" cy="190" r="120" fill="#ffffff" fill-opacity="0.08" />
    <circle cx="160" cy="620" r="190" fill="#000000" fill-opacity="0.12" />
    <path d="M60 610 Q 250 470 580 560" fill="none" stroke="#ffffff" stroke-opacity="0.25" stroke-width="14" stroke-linecap="round" />
    <text x="48" y="735" fill="#ffffff" fill-opacity="0.75" font-family="Arial, sans-serif" font-size="44" font-weight="700" letter-spacing="6">${label}</text>
  </svg>`
}

async function mockApi(page: Page, options: { media?: MediaItem[] } = {}) {
  const mediaItems = options.media ?? media

  await page.route('**/api/v1/**', async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const path = url.pathname
    const method = request.method()

    if (path === '/api/v1/workouts' && method === 'GET') {
      return route.fulfill({ json: workouts })
    }

    if (path === '/api/v1/workouts' && method === 'POST') {
      return route.fulfill({
        status: 201,
        json: {
          id: 99,
          type: 'CARDIO',
          durationMinutes: 30,
          caloriesBurned: 200,
          createdAt: FIXED_TIME.toISOString(),
        },
      })
    }

    if (path === '/api/v1/users' && method === 'GET') {
      return route.fulfill({ json: users })
    }

    if (path === '/api/v1/media' && method === 'GET') {
      return route.fulfill({ json: mediaItems })
    }

    if (path === '/api/v1/media' && method === 'POST') {
      return route.fulfill({ status: 201, json: mediaItems[0] ?? {} })
    }

    if (/^\/api\/v1\/media\/\d+\/download$/.test(path)) {
      const isFront = path.includes('/1/')
      return route.fulfill({
        contentType: 'image/svg+xml',
        body: isFront
          ? previewSvg('#3f6212', '#0f172a', 'FRONT')
          : previewSvg('#9a3412', '#111827', 'SIDE'),
      })
    }

    if (method === 'DELETE') {
      return route.fulfill({ status: 204, body: '' })
    }

    return route.fulfill({ json: {} })
  })
}

async function fixClock(page: Page) {
  await page.clock.setFixedTime(FIXED_TIME)
}

export async function openAuthenticated(
  page: Page,
  path: string,
  options: { media?: MediaItem[] } = {},
) {
  await page.addInitScript((token) => {
    localStorage.setItem('token', token)
    localStorage.setItem('refreshToken', 'visual-refresh-token')
    localStorage.setItem('app_lang', 'ru')
  }, createToken())
  await mockApi(page, options)
  await fixClock(page)
  await page.goto(path)
}

export async function openGuest(page: Page, path = '/') {
  await page.addInitScript(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('refreshToken')
    localStorage.setItem('app_lang', 'ru')
  })
  await mockApi(page, { media: [] })
  await fixClock(page)
  await page.goto(path)
}

export async function waitForAssets(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready
  })
  await page.waitForFunction(() =>
    Array.from(document.images).every(
      (image) => image.complete && image.naturalWidth > 0,
    ),
  )
}

export function expectScreenshot(page: Page, name: string, fullPage = true) {
  return expect(page).toHaveScreenshot(name, {
    fullPage,
    animations: 'disabled',
    caret: 'hide',
  })
}
