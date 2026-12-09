import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { Modal } from './Modal'

describe('Modal', () => {
  it('renders nothing while closed', () => {
    const { container } = render(
      <Modal open={false} onClose={() => {}} title="Details">
        <p>Body</p>
      </Modal>,
    )

    expect(container).toBeEmptyDOMElement()
  })

  it('renders the dialog with title, body and footer', () => {
    render(
      <Modal
        open
        onClose={() => {}}
        title="Details"
        description="Extra info"
        footer={<button type="button">Confirm</button>}
      >
        <p>Body</p>
      </Modal>,
    )

    expect(screen.getByRole('dialog', { name: 'Details' })).toBeInTheDocument()
    expect(screen.getByText('Extra info')).toBeInTheDocument()
    expect(screen.getByText('Body')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument()
  })

  it('closes on Escape', async () => {
    const onClose = jest.fn()
    const user = userEvent.setup()
    render(
      <Modal open onClose={onClose} title="Details">
        <p>Body</p>
      </Modal>,
    )

    await user.keyboard('{Escape}')

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closes from the close button', async () => {
    const onClose = jest.fn()
    const user = userEvent.setup()
    render(
      <Modal open onClose={onClose} title="Details">
        <p>Body</p>
      </Modal>,
    )

    await user.click(screen.getByRole('button', { name: 'Close' }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('does not close when the dialog itself is clicked', async () => {
    const onClose = jest.fn()
    const user = userEvent.setup()
    render(
      <Modal open onClose={onClose} title="Details">
        <p>Body</p>
      </Modal>,
    )

    await user.click(screen.getByText('Body'))

    expect(onClose).not.toHaveBeenCalled()
  })

  it('closes when the backdrop is clicked', () => {
    const onClose = jest.fn()
    render(
      <Modal open onClose={onClose} title="Details">
        <p>Body</p>
      </Modal>,
    )

    fireEvent.click(document.querySelector('.backdrop') as HTMLElement)

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('ignores Escape and backdrop clicks when not dismissible', async () => {
    const onClose = jest.fn()
    const user = userEvent.setup()
    render(
      <Modal open onClose={onClose} title="Locked" dismissible={false}>
        <p>Body</p>
      </Modal>,
    )

    expect(
      screen.queryByRole('button', { name: 'Close' }),
    ).not.toBeInTheDocument()

    await user.keyboard('{Escape}')
    fireEvent.click(document.querySelector('.backdrop') as HTMLElement)

    expect(onClose).not.toHaveBeenCalled()
  })

  it('keeps focus in a controlled input while the parent re-renders', async () => {
    function FormModal() {
      const [name, setName] = useState('')

      return (
        <Modal open onClose={() => {}} title="Form">
          <input
            aria-label="Name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Modal>
      )
    }

    const user = userEvent.setup()
    render(<FormModal />)

    const input = screen.getByLabelText('Name')
    await user.click(input)
    await user.type(input, 'Alex')

    expect(input).toHaveValue('Alex')
    expect(input).toHaveFocus()
  })

  it('moves focus into the dialog and restores it on close', async () => {
    function Harness() {
      const [open, setOpen] = useState(false)

      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Open
          </button>
          <Modal open={open} onClose={() => setOpen(false)} title="Details">
            <p>Body</p>
          </Modal>
        </>
      )
    }

    const user = userEvent.setup()
    render(<Harness />)

    const trigger = screen.getByRole('button', { name: 'Open' })
    await user.click(trigger)

    expect(screen.getByRole('dialog')).toHaveFocus()

    await user.click(screen.getByRole('button', { name: 'Close' }))

    expect(trigger).toHaveFocus()
  })

  it('traps Tab focus inside the dialog', async () => {
    const user = userEvent.setup()
    render(
      <Modal
        open
        onClose={() => {}}
        title="Details"
        footer={
          <>
            <button type="button">Cancel</button>
            <button type="button">Confirm</button>
          </>
        }
      >
        <p>Body</p>
      </Modal>,
    )

    const close = screen.getByRole('button', { name: 'Close' })
    const confirm = screen.getByRole('button', { name: 'Confirm' })

    confirm.focus()
    await user.tab()
    expect(close).toHaveFocus()

    await user.tab({ shift: true })
    expect(confirm).toHaveFocus()
  })

  it('locks and restores the body scroll position', () => {
    document.body.style.overflow = 'scroll'

    const { unmount } = render(
      <Modal open onClose={() => {}} title="Details">
        <p>Body</p>
      </Modal>,
    )

    expect(document.body.style.overflow).toBe('hidden')

    unmount()

    expect(document.body.style.overflow).toBe('scroll')
    document.body.style.overflow = ''
  })
})
