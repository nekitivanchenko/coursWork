import { render } from '@testing-library/react'
import { Skeleton } from './Skeleton'

describe('Skeleton', () => {
  it('renders a decorative placeholder with extra classes', () => {
    const { container } = render(<Skeleton className="tile" />)
    const skeleton = container.firstElementChild

    expect(skeleton).toHaveClass('skeleton', 'tile')
    expect(skeleton).toHaveAttribute('aria-hidden', 'true')
  })
})
