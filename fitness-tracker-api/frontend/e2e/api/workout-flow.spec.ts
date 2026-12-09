import { expect, test } from '@playwright/test'

test.describe('e2e: workout user scenario', () => {
  test('login -> create workouts -> list with filter', async ({ request }) => {
    const unique = Date.now()
    const email = `e2e_${unique}@example.com`
    const password = 'secret123'

    const register = await request.post('/api/v1/users/register', {
      data: { username: `e2e_${unique}`, email, password },
    })
    expect(register.status()).toBe(201)

    const login = await request.post('/api/v1/users/auth/sign-in', {
      data: { email, password },
    })
    expect(login.status()).toBe(200)
    const tokens = await login.json()
    expect(tokens.token).toBeTruthy()
    expect(tokens.refreshToken).toBeTruthy()
    const auth = { Authorization: `Bearer ${tokens.token}` }

    const cardio = await request.post('/api/v1/workouts', {
      headers: auth,
      data: { type: 'CARDIO', durationMinutes: 45, caloriesBurned: 350 },
    })
    expect(cardio.status()).toBe(201)

    const strength = await request.post('/api/v1/workouts', {
      headers: auth,
      data: { type: 'STRENGTH', durationMinutes: 60, caloriesBurned: 500 },
    })
    expect(strength.status()).toBe(201)

    const list = await request.get('/api/v1/workouts', { headers: auth })
    expect(list.status()).toBe(200)
    expect((await list.json()).length).toBe(2)

    const filtered = await request.post('/api/v1/workouts/filter', {
      headers: auth,
      data: { type: 'CARDIO' },
    })
    expect(filtered.status()).toBe(200)
    const page = await filtered.json()
    expect(page.totalElements).toBe(1)
    expect(page.content[0].type).toBe('CARDIO')

    const anonymous = await request.get('/api/v1/workouts')
    expect(anonymous.status()).toBe(401)
  })
})
