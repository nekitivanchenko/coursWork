import { render, screen } from '@testing-library/react'
import { Brand } from './Brand'

describe('Brand', () => {
  it('renders the product name', () => {
    render(<Brand />)

    expect(screen.getByText('Fitness')).toBeInTheDocument()
    expect(screen.getByText('Tracker')).toBeInTheDocument()
  })

  it('uses compact sizing when requested', () => {
    const { container } = render(<Brand compact />)

    expect(container.querySelector('.compact')).not.toBeNull()
  })
})
