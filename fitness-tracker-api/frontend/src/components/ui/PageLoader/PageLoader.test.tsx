import { render, screen } from '@testing-library/react'
import { I18nProvider } from '@/i18n/I18nProvider'
import { translations } from '@/i18n/translations'
import { PageLoader } from './PageLoader'

function renderLoader() {
  return render(
    <I18nProvider>
      <PageLoader />
    </I18nProvider>,
  )
}

describe('PageLoader', () => {
  it('renders a decorative spinner', () => {
    const { container } = renderLoader()

    expect(container.querySelector('.loader')).not.toBeNull()
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull()
  })

  it('announces the loading state to assistive technology', () => {
    renderLoader()

    expect(
      screen.getByRole('status', { name: translations.ru.loading_text }),
    ).toBeInTheDocument()
  })
})
