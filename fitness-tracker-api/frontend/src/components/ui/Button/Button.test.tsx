import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from './Button'

describe('Button', () => {
  it('renders its label', () => {
    render(<Button>Save workout</Button>)

    expect(
      screen.getByRole('button', { name: 'Save workout' }),
    ).toBeInTheDocument()
  })

  it('calls onClick when pressed', async () => {
    const onClick = jest.fn()
    const user = userEvent.setup()
    render(<Button onClick={onClick}>Add</Button>)

    await user.click(screen.getByRole('button', { name: 'Add' }))

    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('is disabled and marked busy while loading', () => {
    render(<Button loading>Saving</Button>)

    const button = screen.getByRole('button', { name: 'Saving' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
  })

  it('does not fire onClick while loading', async () => {
    const onClick = jest.fn()
    const user = userEvent.setup()
    render(
      <Button loading onClick={onClick}>
        Saving
      </Button>,
    )

    await user.click(screen.getByRole('button', { name: 'Saving' }))

    expect(onClick).not.toHaveBeenCalled()
  })

  it('replaces icons with a spinner while loading', () => {
    const { rerender } = render(
      <Button leftIcon={<span>left</span>} rightIcon={<span>right</span>}>
        Save
      </Button>,
    )

    expect(screen.getByText('left')).toBeInTheDocument()
    expect(screen.getByText('right')).toBeInTheDocument()

    rerender(
      <Button
        loading
        leftIcon={<span>left</span>}
        rightIcon={<span>right</span>}
      >
        Save
      </Button>,
    )

    expect(screen.queryByText('left')).not.toBeInTheDocument()
    expect(screen.queryByText('right')).not.toBeInTheDocument()
    expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true')
  })

  it('defaults to type="button" so it cannot submit a form', () => {
    render(<Button>Cancel</Button>)

    expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
  })

  it('keeps an explicit submit type', () => {
    render(<Button type="submit">Save</Button>)

    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit')
  })

  it('applies the variant class', () => {
    render(<Button variant="danger">Delete</Button>)

    expect(screen.getByRole('button')).toHaveClass('danger')
  })
})
