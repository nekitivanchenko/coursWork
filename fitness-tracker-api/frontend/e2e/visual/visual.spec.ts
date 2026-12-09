import { expect, test } from '@playwright/test'
import {
  expectScreenshot,
  openAuthenticated,
  openGuest,
  waitForAssets,
} from './helpers'

test.describe('visual regression', () => {
  test('login', async ({ page }) => {
    await openGuest(page)

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Твой прогресс. Твои правила.',
      }).first(),
    ).toBeVisible()
    await waitForAssets(page)

    await expectScreenshot(page, 'login.png')
  })

  test('dashboard', async ({ page }) => {
    await openAuthenticated(page, '/dashboard')

    await expect(
      page.getByRole('heading', { level: 1, name: 'Обзор' }),
    ).toBeVisible()
    await expect(page.getByText('Всего тренировок')).toBeVisible()
    await waitForAssets(page)

    await expectScreenshot(page, 'dashboard.png')
  })

  test('workouts list', async ({ page }) => {
    await openAuthenticated(page, '/workouts')

    await expect(
      page.getByRole('heading', { level: 1, name: 'Тренировки' }),
    ).toBeVisible()
    await expect(page.getByRole('heading', { level: 3, name: 'Силовая' })).toBeVisible()
    await waitForAssets(page)

    await expectScreenshot(page, 'workouts.png')
  })

  test('new workout modal', async ({ page }) => {
    await openAuthenticated(page, '/workouts')

    await page
      .getByRole('button', { name: 'Добавить', exact: true })
      .click()

    const dialog = page.getByRole('dialog', { name: 'Новая тренировка' })
    await expect(dialog).toBeVisible()
    await waitForAssets(page)

    await expect(dialog).toHaveScreenshot('workout-modal.png', {
      animations: 'disabled',
      caret: 'hide',
    })
  })

  test('profile', async ({ page }) => {
    await openAuthenticated(page, '/profile')

    await expect(
      page.getByRole('heading', { level: 1, name: 'Профиль' }),
    ).toBeVisible()
    await expect(page.getByText('Alex Morgan')).toBeVisible()
    await waitForAssets(page)

    await expectScreenshot(page, 'profile.png')
  })

  test('empty media library', async ({ page }) => {
    await openAuthenticated(page, '/media', { media: [] })

    await expect(
      page.getByRole('heading', { level: 1, name: 'Медиа' }),
    ).toBeVisible()
    await expect(page.getByText('Нет файлов')).toBeVisible()
    await waitForAssets(page)

    await expectScreenshot(page, 'media-empty.png')
  })

  test('media gallery', async ({ page }) => {
    await openAuthenticated(page, '/media')

    await expect(
      page.getByRole('heading', { level: 1, name: 'Медиа' }),
    ).toBeVisible()
    await expect(page.locator('article img')).toHaveCount(2)
    await waitForAssets(page)

    await expectScreenshot(page, 'media-gallery.png')
  })
})
