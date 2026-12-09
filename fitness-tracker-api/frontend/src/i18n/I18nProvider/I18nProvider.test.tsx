import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nProvider, useI18n } from './I18nProvider'

function Consumer() {
  const { lang, setLang, t } = useI18n()

  return (
    <div>
      <span data-testid="lang">{lang}</span>
      <span>{t('app_name')}</span>
      <span data-testid="missing">{t('definitely_missing_key')}</span>
      <button type="button" onClick={() => setLang('en')}>
        switch
      </button>
    </div>
  )
}

describe('I18nProvider', () => {
  it('provides translations for the current language', () => {
    render(
      <I18nProvider>
        <Consumer />
      </I18nProvider>,
    )

    expect(screen.getByTestId('lang')).toHaveTextContent('ru')
    expect(screen.getByText('Fitness Tracker')).toBeInTheDocument()
  })

  it('falls back to the translation key when it is missing', () => {
    render(
      <I18nProvider>
        <Consumer />
      </I18nProvider>,
    )

    expect(screen.getByTestId('missing')).toHaveTextContent(
      'definitely_missing_key',
    )
  })

  it('switches language and persists the choice', async () => {
    const user = userEvent.setup()
    render(
      <I18nProvider>
        <Consumer />
      </I18nProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'switch' }))

    expect(screen.getByTestId('lang')).toHaveTextContent('en')
    expect(localStorage.getItem('app_lang')).toBe('en')
  })

  it('keeps the document language in sync with the selected language', async () => {
    const user = userEvent.setup()
    render(
      <I18nProvider>
        <Consumer />
      </I18nProvider>,
    )

    expect(document.documentElement.lang).toBe('ru')

    await user.click(screen.getByRole('button', { name: 'switch' }))

    expect(document.documentElement.lang).toBe('en')
  })

  it('restores a stored language', () => {
    localStorage.setItem('app_lang', 'zh')

    render(
      <I18nProvider>
        <Consumer />
      </I18nProvider>,
    )

    expect(screen.getByTestId('lang')).toHaveTextContent('zh')
    expect(document.documentElement.lang).toBe('zh')
  })

  it('ignores an unsupported stored language', () => {
    localStorage.setItem('app_lang', 'de')

    render(
      <I18nProvider>
        <Consumer />
      </I18nProvider>,
    )

    expect(screen.getByTestId('lang')).toHaveTextContent('ru')
    expect(document.documentElement.lang).toBe('ru')
  })

  it('throws when used outside of the provider', () => {
    const consoleError = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {})

    expect(() => render(<Consumer />)).toThrow(
      'useI18n must be used within I18nProvider',
    )

    consoleError.mockRestore()
  })
})
