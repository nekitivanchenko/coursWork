import { render, screen } from '@testing-library/react'
import { translations } from '@/i18n/translations'
import App from './App'

describe('App', () => {
  it('renders the login page for guests', async () => {
    render(<App />)

    const headings = await screen.findAllByRole('heading', {
      level: 1,
      name: translations.ru.hero_title,
    })

    expect(headings.length).toBeGreaterThan(0)
  })
})
