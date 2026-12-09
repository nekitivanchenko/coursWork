import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SelectField, TextField } from './Field'

describe('TextField', () => {
  it('links the label with the input', () => {
    render(<TextField label="Email" value="" onChange={() => {}} />)

    expect(screen.getByLabelText('Email')).toBeInTheDocument()
  })

  it('toggles password visibility when revealable', async () => {
    const user = userEvent.setup()
    render(<TextField label="Password" revealable defaultValue="secret" />)

    const input = screen.getByLabelText('Password')
    expect(input).toHaveAttribute('type', 'password')

    await user.click(screen.getByRole('button', { name: 'Show password' }))

    expect(input).toHaveAttribute('type', 'text')
    expect(
      screen.getByRole('button', { name: 'Hide password' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Hide password' }))

    expect(input).toHaveAttribute('type', 'password')
    expect(
      screen.getByRole('button', { name: 'Show password' }),
    ).toBeInTheDocument()
  })

  it('does not add a reveal button unless asked', () => {
    render(<TextField label="Email" type="email" />)

    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email')
    expect(
      screen.queryByRole('button', { name: 'Show password' }),
    ).not.toBeInTheDocument()
  })

  it('shows an error message and marks the field invalid', () => {
    render(<TextField id="email" label="Email" error="Required" />)

    const input = screen.getByLabelText('Email')
    expect(screen.getByText('Required')).toBeInTheDocument()
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAttribute('aria-describedby', 'email-message')
    expect(screen.getByText('Required')).toHaveAttribute(
      'id',
      'email-message',
    )
  })

  it('describes a valid field with its hint', () => {
    render(<TextField id="email" label="Email" hint="Use your work email" />)

    const input = screen.getByLabelText('Email')
    expect(input).toHaveAttribute('aria-invalid', 'false')
    expect(input).toHaveAttribute('aria-describedby', 'email-message')
    expect(screen.getByText('Use your work email')).toHaveAttribute(
      'id',
      'email-message',
    )
  })

  it('prefers the error over the hint', () => {
    render(
      <TextField
        id="email"
        label="Email"
        error="Required"
        hint="Use your work email"
      />,
    )

    expect(screen.getByText('Required')).toHaveAttribute('role', 'alert')
    expect(screen.queryByText('Use your work email')).not.toBeInTheDocument()
  })
})

describe('SelectField', () => {
  it('renders options inside the labelled select', () => {
    render(
      <SelectField label="Type" defaultValue="CARDIO">
        <option value="CARDIO">Cardio</option>
        <option value="STRENGTH">Strength</option>
      </SelectField>,
    )

    const select = screen.getByLabelText('Type')
    expect(select).toHaveValue('CARDIO')
    expect(screen.getByRole('option', { name: 'Strength' })).toBeInTheDocument()
  })

  it('describes the select with its hint', () => {
    render(
      <SelectField id="type" label="Type" hint="Pick a workout type">
        <option value="CARDIO">Cardio</option>
      </SelectField>,
    )

    expect(screen.getByLabelText('Type')).toHaveAttribute(
      'aria-describedby',
      'type-hint',
    )
    expect(screen.getByText('Pick a workout type')).toHaveAttribute(
      'id',
      'type-hint',
    )
  })
})
