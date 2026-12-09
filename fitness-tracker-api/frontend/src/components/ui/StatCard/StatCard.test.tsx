import { render, screen } from '@testing-library/react'
import { Dumbbell } from 'lucide-react'
import { StatCard } from './StatCard'

describe('StatCard', () => {
  it('renders label, value, unit and hint', () => {
    render(
      <StatCard
        label="Total calories"
        value="1 240"
        unit="kcal"
        hint="last week"
        icon={Dumbbell}
      />,
    )

    expect(screen.getByText('Total calories')).toBeInTheDocument()
    expect(screen.getByText('1 240')).toBeInTheDocument()
    expect(screen.getByText('kcal')).toBeInTheDocument()
    expect(screen.getByText('last week')).toBeInTheDocument()
  })

  it('omits the optional unit and hint when not provided', () => {
    render(<StatCard label="Total" value={0} icon={Dumbbell} />)

    expect(screen.getByText('0')).toBeInTheDocument()
    expect(screen.queryByText('kcal')).not.toBeInTheDocument()
    expect(screen.queryByText('last week')).not.toBeInTheDocument()
  })

  it('applies the tone class', () => {
    const { container } = render(
      <StatCard label="Total" value={42} icon={Dumbbell} tone="orange" />,
    )

    expect(container.querySelector('.orange')).not.toBeNull()
  })

  it('forwards the animation delay and extra class', () => {
    const { container } = render(
      <StatCard
        label="Total"
        value={42}
        icon={Dumbbell}
        delay={140}
        className="wide"
      />,
    )

    const card = container.firstElementChild as HTMLElement
    expect(card).toHaveClass('wide')
    expect(card).toHaveStyle({ animationDelay: '140ms' })
  })
})
