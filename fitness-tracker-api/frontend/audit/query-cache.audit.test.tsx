import { render, screen } from '@testing-library/react'
import { useQuery } from '@/services/api/query'
import { tokenStore } from '@/services/api/client'

function Probe({ fetcher }: { fetcher: () => Promise<string> }) {
  const { data } = useQuery('audit-session-cache', fetcher)

  return <span>{data ?? 'loading'}</span>
}

describe('audit: query cache across sessions', () => {

  it('does not show the previous account data after logout and login', async () => {
    const fetcherA = jest.fn().mockResolvedValue('DATA OF USER A')
    const first = render(<Probe fetcher={fetcherA} />)

    await screen.findByText('DATA OF USER A')
    first.unmount()

    tokenStore.clear()
    localStorage.setItem('token', 'token-of-user-b')

    const fetcherB = jest.fn().mockResolvedValue('DATA OF USER B')
    render(<Probe fetcher={fetcherB} />)

    expect(screen.queryByText('DATA OF USER A')).not.toBeInTheDocument()
  })
})
