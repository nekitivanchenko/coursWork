import { ChevronDown, Eye, EyeOff, type LucideIcon } from 'lucide-react'
import {
  useId,
  useState,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
} from 'react'
import { cn } from '@/utils/cn'
import styles from './Field.module.scss'

export interface TextFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'className'> {
  label: string
  error?: string | null
  hint?: string
  icon?: LucideIcon
  revealable?: boolean
}

export function TextField({
  label,
  error,
  hint,
  icon: Icon,
  revealable = false,
  id,
  type = 'text',
  ...rest
}: TextFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const messageId = `${inputId}-message`
  const [revealed, setRevealed] = useState(false)
  const resolvedType = revealable ? (revealed ? 'text' : 'password') : type

  return (
    <div className={styles.group}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>
      <div className={styles.control}>
        {Icon && (
          <Icon className={styles.icon} aria-hidden="true" />
        )}
        <input
          id={inputId}
          type={resolvedType}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? messageId : undefined}
          className={cn(
            styles.input,
            Icon && styles.hasIcon,
            revealable && styles.hasReveal,
            error ? styles.invalid : undefined,
          )}
          {...rest}
        />
        {revealable && (
          <button
            type="button"
            onClick={() => setRevealed((value) => !value)}
            className={styles.reveal}
            aria-label={revealed ? 'Hide password' : 'Show password'}
          >
            {revealed ? (
              <EyeOff className={styles.revealIcon} />
            ) : (
              <Eye className={styles.revealIcon} />
            )}
          </button>
        )}
      </div>
      {error ? (
        <p id={messageId} role="alert" className={styles.errorText}>
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className={styles.hintText}>
          {hint}
        </p>
      ) : null}
    </div>
  )
}

export interface SelectFieldProps
  extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className'> {
  label: string
  hint?: string
}

export function SelectField({
  label,
  hint,
  id,
  children,
  ...rest
}: SelectFieldProps) {
  const generatedId = useId()
  const selectId = id ?? generatedId
  const hintId = `${selectId}-hint`

  return (
    <div className={styles.group}>
      <label htmlFor={selectId} className={styles.label}>
        {label}
      </label>
      <div className={styles.control}>
        <select
          id={selectId}
          aria-describedby={hint ? hintId : undefined}
          className={cn(styles.input, styles.select)}
          {...rest}
        >
          {children}
        </select>
        <ChevronDown className={styles.chevron} aria-hidden="true" />
      </div>
      {hint && (
        <p id={hintId} className={styles.hintText}>
          {hint}
        </p>
      )}
    </div>
  )
}
