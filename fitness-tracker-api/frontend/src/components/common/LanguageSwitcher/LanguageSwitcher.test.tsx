import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@/test/utils'
import { LanguageSwitcher } from './LanguageSwitcher'

describe('LanguageSwitcher', () => {
  it('marks the current language as pressed', () => {
    renderWithProviders(<LanguageSwitcher />)

    expect(screen.getByRole('button', { name: 'RU' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: 'EN' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it('switches language, persists the choice and updates the document lang', async () => {
    const user = userEvent.setup()
    renderWithProviders(<LanguageSwitcher />)

    await user.click(screen.getByRole('button', { name: 'EN' }))

    expect(screen.getByRole('button', { name: 'EN' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(screen.getByRole('button', { name: 'RU' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(localStorage.getItem('app_lang')).toBe('en')
    expect(document.documentElement.lang).toBe('en')
  })

  it('supports all bundled languages', async () => {
    const user = userEvent.setup()
    renderWithProviders(<LanguageSwitcher />)

    await user.click(screen.getByRole('button', { name: '中文' }))

    expect(screen.getByRole('button', { name: '中文' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(localStorage.getItem('app_lang')).toBe('zh')
    expect(document.documentElement.lang).toBe('zh')
  })

  it('falls back to Russian for an unsupported stored language', () => {
    localStorage.setItem('app_lang', 'de')

    renderWithProviders(<LanguageSwitcher />)

    expect(screen.getByRole('button', { name: 'RU' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(document.documentElement.lang).toBe('ru')
  })
})
