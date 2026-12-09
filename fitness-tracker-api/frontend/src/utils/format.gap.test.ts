import { formatDate, formatDateTime, localeFor } from './format'

describe('date formatting - invalid input handling', () => {
  it('renders localized placeholder instead of raw invalid date', () => {
    expect(formatDateTime('not-a-date', 'ru')).toBe('—')
  })

  it('renders localized placeholder for date-only formatting of invalid input', () => {
    expect(formatDate('not-a-date', 'en')).toBe('—')
  })

  it('maps locales to runtime locale strings', () => {
    expect(localeFor('ru')).toBe('ru-RU')
    expect(localeFor('en')).toBe('en-US')
    expect(localeFor('zh')).toBe('zh-CN')
  })
})
