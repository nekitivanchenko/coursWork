import { render } from '@testing-library/react'
import { WorkoutTypeIcon } from './WorkoutTypeIcon'

describe('WorkoutTypeIcon', () => {
  it('renders the tone matching the workout type', () => {
    const { container } = render(<WorkoutTypeIcon type="CARDIO" />)

    expect(container.firstElementChild).toHaveClass('badge', 'md', 'toneRose')
  })

  it('supports the small size', () => {
    const { container } = render(<WorkoutTypeIcon type="STRENGTH" size="sm" />)

    expect(container.firstElementChild).toHaveClass('sm', 'toneVolt')
  })

  it('falls back to the neutral tone for unknown types', () => {
    const { container } = render(
      <WorkoutTypeIcon type={'UNKNOWN' as never} />,
    )

    expect(container.firstElementChild).toHaveClass('toneNeutral')
  })
})
