import { act, fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { translations } from '@/i18n/translations'
import { renderWithProviders } from '@/test/utils'
import {
  useToast,
  type ToastOptions,
  type ToastType,
} from './ToastProvider'

function Trigger({
  message = 'Workout saved',
  type = 'success',
  options,
}: {
  message?: string
  type?: ToastType
  options?: ToastOptions
}) {
  const { showToast } = useToast()

  return (
    <button
      type="button"
      onClick={() => showToast(message, type, options)}
    >
      Notify
    </button>
  )
}

function ClearAll() {
  const { dismissAll } = useToast()

  return (
    <button type="button" onClick={dismissAll}>
      Clear all
    </button>
  )
}

describe('ToastProvider', () => {
  afterEach(() => {
    jest.useRealTimers()
  })

  it('shows a toast with the default title for its type', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Trigger />)

    await user.click(screen.getByRole('button', { name: 'Notify' }))

    expect(await screen.findByText('Workout saved')).toBeInTheDocument()
    expect(screen.getByText(translations.ru.toast_success)).toBeInTheDocument()
  })

  it('can be dismissed by the user', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Trigger />)

    await user.click(screen.getByRole('button', { name: 'Notify' }))
    await screen.findByText('Workout saved')

    await user.click(
      screen.getByRole('button', { name: translations.ru.close_btn }),
    )

    const message = await screen.findByText('Workout saved')

    expect(message.closest('.toast')).toHaveClass('toastExiting')
  })

  it('removes a toast automatically after its default duration', () => {
    jest.useFakeTimers()
    renderWithProviders(<Trigger />)

    fireEvent.click(screen.getByRole('button', { name: 'Notify' }))

    expect(screen.getByText('Workout saved')).toBeInTheDocument()

    act(() => {
      jest.advanceTimersByTime(2500)
    })

    expect(screen.getByText('Workout saved').closest('.toast')).toHaveClass(
      'toastExiting',
    )

    act(() => {
      jest.advanceTimersByTime(300)
    })

    expect(screen.queryByText('Workout saved')).not.toBeInTheDocument()
  })

  it('keeps a toast with duration 0 until it is dismissed', () => {
    jest.useFakeTimers()
    renderWithProviders(<Trigger type="info" options={{ duration: 0 }} />)

    fireEvent.click(screen.getByRole('button', { name: 'Notify' }))

    act(() => {
      jest.advanceTimersByTime(60_000)
    })

    expect(screen.getByText('Workout saved')).toBeInTheDocument()
  })

  it('runs an action callback and dismisses the toast', async () => {
    const onAction = jest.fn()
    const user = userEvent.setup()
    renderWithProviders(
      <Trigger
        options={{
          actions: [{ label: 'Undo', onClick: onAction }],
        }}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Notify' }))
    await user.click(screen.getByRole('button', { name: 'Undo' }))

    expect(onAction).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Workout saved').closest('.toast')).toHaveClass(
      'toastExiting',
    )
  })

  it('only dismisses the toast whose close button was pressed', async () => {
    const user = userEvent.setup()
    renderWithProviders(
      <>
        <Trigger message="First toast" />
        <Trigger message="Second toast" />
      </>,
    )

    const [firstNotify, secondNotify] = screen.getAllByRole('button', {
      name: 'Notify',
    })
    await user.click(firstNotify)
    await user.click(secondNotify)

    const firstToast = screen.getByText('First toast').closest('.toast')
    const secondToast = screen.getByText('Second toast').closest('.toast')

    await user.click(

      firstToast?.querySelector('button') as HTMLButtonElement,
    )

    expect(firstToast).toHaveClass('toastExiting')
    expect(secondToast).not.toHaveClass('toastExiting')
  })

  it('dismissAll marks every visible toast as exiting and then removes them', () => {
    jest.useFakeTimers()
    renderWithProviders(
      <>
        <Trigger message="First toast" />
        <Trigger message="Second toast" />
        <ClearAll />
      </>,
    )

    const [firstNotify, secondNotify] = screen.getAllByRole('button', {
      name: 'Notify',
    })
    fireEvent.click(firstNotify)
    fireEvent.click(secondNotify)

    fireEvent.click(screen.getByRole('button', { name: 'Clear all' }))

    expect(screen.getByText('First toast').closest('.toast')).toHaveClass(
      'toastExiting',
    )
    expect(screen.getByText('Second toast').closest('.toast')).toHaveClass(
      'toastExiting',
    )

    act(() => {
      jest.advanceTimersByTime(300)
    })

    expect(screen.queryByText('First toast')).not.toBeInTheDocument()
    expect(screen.queryByText('Second toast')).not.toBeInTheDocument()
  })
})
