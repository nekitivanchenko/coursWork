import { render, screen } from '@testing-library/react'
import { Dumbbell } from 'lucide-react'
import { EmptyState } from './EmptyState'

describe('EmptyState', () => {
  it('renders title, description and action', () => {
    render(
      <EmptyState
        icon={Dumbbell}
        title="No workouts yet"
        description="Add your first session"
        action={<button type="button">Add workout</button>}
      />,
    )

    expect(screen.getByText('No workouts yet')).toBeInTheDocument()
    expect(screen.getByText('Add your first session')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Add workout' }),
    ).toBeInTheDocument()
  })

  it('renders only the title when optional content is missing', () => {
    render(<EmptyState icon={Dumbbell} title="Nothing here" />)

    expect(screen.getByText('Nothing here')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('hides the decorative icon from assistive technology', () => {
    const { container } = render(<EmptyState icon={Dumbbell} title="Empty" />)

    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull()
  })
})
