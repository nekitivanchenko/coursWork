import { render, screen } from '@testing-library/react'
import { PageHeader } from './PageHeader'

describe('PageHeader', () => {
  it('renders title, subtitle and eyebrow', () => {
    render(
      <PageHeader
        eyebrow="Fitness Tracker"
        title="Workouts"
        subtitle="Your recent sessions"
      />,
    )

    expect(
      screen.getByRole('heading', { level: 1, name: 'Workouts' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Your recent sessions')).toBeInTheDocument()
    expect(screen.getByText('Fitness Tracker')).toBeInTheDocument()
  })

  it('renders actions when provided', () => {
    render(
      <PageHeader
        title="Workouts"
        actions={<button type="button">Add workout</button>}
      />,
    )

    expect(
      screen.getByRole('button', { name: 'Add workout' }),
    ).toBeInTheDocument()
  })
})
