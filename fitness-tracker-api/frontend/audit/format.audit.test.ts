import { formatDate, formatDateTime } from '@/utils/format'

describe('audit: date formatting robustness', () => {

  it('renders a placeholder instead of "Invalid Date"', () => {
    expect(formatDateTime('not-a-date', 'ru')).toBe('—')
    expect(formatDate('not-a-date', 'ru')).toBe('—')
  })
})
