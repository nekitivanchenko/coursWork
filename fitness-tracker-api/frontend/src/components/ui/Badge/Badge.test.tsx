import { render, screen } from '@testing-library/react'
import { Badge } from './Badge'

describe('Badge', () => {
  it('renders its children', () => {
    render(<Badge>New</Badge>)

    expect(screen.getByText('New')).toBeInTheDocument()
  })

  it('uses the neutral tone by default', () => {
    render(<Badge>New</Badge>)

    expect(screen.getByText('New')).toHaveClass('badge', 'neutral')
  })

  it('applies the selected tone and extra class', () => {
    render(
      <Badge tone="volt" className="count">
        Live
      </Badge>,
    )

    expect(screen.getByText('Live')).toHaveClass('badge', 'volt', 'count')
  })
})
