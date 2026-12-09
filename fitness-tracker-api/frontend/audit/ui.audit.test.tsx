import { act, fireEvent, screen } from '@testing-library/react'
import { Modal } from '@/components/ui/Modal'
import { TextField } from '@/components/ui/Field'
import {
  useToast,
  type ToastOptions,
  type ToastType,
} from '@/components/common/ToastProvider'
import { translations } from '@/i18n/translations'
import { renderWithProviders } from '@/test/utils'

function ToastTrigger({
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
    <button type="button" onClick={() => showToast(message, type, options)}>
      Notify
    </button>
  )
}

describe('audit: ui accessibility and i18n', () => {
  afterEach(() => {
    jest.useRealTimers()
  })

  it('localizes the modal close button label', () => {
    renderWithProviders(
      <Modal open onClose={jest.fn()} title="Новая тренировка">
        <p>Тело</p>
      </Modal>,
    )

    expect(
      screen.getByRole('dialog', { name: 'Новая тренировка' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: translations.ru.close_btn }),
    ).toBeInTheDocument()
  })

  it('exposes the modal description programmatically', () => {
    renderWithProviders(
      <Modal
        open
        onClose={jest.fn()}
        title="Удалить аккаунт?"
        description="Это действие необратимо."
      >
        <p>Тело</p>
      </Modal>,
    )

    expect(
      screen.getByRole('dialog', { name: 'Удалить аккаунт?' }),
    ).toHaveAccessibleDescription('Это действие необратимо.')
  })

  it('announces error toasts assertively', () => {
    renderWithProviders(<ToastTrigger type="error" message="Boom" />)

    fireEvent.click(screen.getByRole('button', { name: 'Notify' }))

    const toast = screen.getByText('Boom').closest('[role]')
    expect(toast).toHaveAttribute('role', 'alert')
  })

  it('pauses the auto-dismiss timer while the toast is hovered', () => {
    jest.useFakeTimers()
    renderWithProviders(<ToastTrigger message="Keep me" />)

    fireEvent.click(screen.getByRole('button', { name: 'Notify' }))
    const toast = screen.getByText('Keep me').closest('.toast') as HTMLElement

    fireEvent.mouseEnter(toast)
    act(() => {
      jest.advanceTimersByTime(5000)
    })

    expect(screen.getByText('Keep me')).toBeInTheDocument()
  })

  it('runs a toast action only once on a double click', () => {
    const onConfirm = jest.fn()
    renderWithProviders(
      <ToastTrigger
        message="Удалить тренировку?"
        type="warning"
        options={{
          duration: 0,
          actions: [{ label: 'Да, удалить', onClick: onConfirm }],
        }}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Notify' }))
    const action = screen.getByRole('button', { name: 'Да, удалить' })

    fireEvent.click(action)
    fireEvent.click(action)

    expect(onConfirm).toHaveBeenCalledTimes(1)
  })

  it('localizes the password reveal button label', () => {
    renderWithProviders(
      <TextField
        label={translations.ru.password_label}
        revealable
        value=""
        onChange={() => {}}
      />,
    )

    expect(
      screen.getByRole('button', { name: /показать пароль/i }),
    ).toBeInTheDocument()
  })
})
