import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  type LucideIcon,
} from 'lucide-react'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useI18n } from '@/i18n/I18nProvider'
import { cn } from '@/utils/cn'
import styles from './ToastProvider.module.scss'

export type ToastType = 'success' | 'error' | 'warning' | 'info'

export type ToastActionVariant = 'primary' | 'secondary' | 'danger'

export interface ToastAction {
  label: string
  onClick: () => void
  variant?: ToastActionVariant
}

export interface ToastOptions {
  title?: string
  duration?: number
  actions?: ToastAction[]
}

interface ToastItem {
  id: number
  type: ToastType
  message: string
  title: string
  actions?: ToastAction[]
  exiting: boolean
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType, options?: ToastOptions) => number
  dismissToast: (id: number) => void
  dismissAll: () => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

const ACCENTS: Record<ToastType, string> = {
  success: styles.accentSuccess,
  error: styles.accentError,
  warning: styles.accentWarning,
  info: styles.accentInfo,
}

const ICONS: Record<ToastType, LucideIcon> = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
}

const DEFAULT_DURATION: Record<ToastType, number> = {
  success: 2500,
  info: 3000,
  warning: 4000,
  error: 4000,
}

const ACTION_CLASSES: Record<ToastActionVariant, string> = {
  primary: styles.actionPrimary,
  secondary: styles.actionSecondary,
  danger: styles.actionDanger,
}

let nextId = 1

export function ToastProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const timers = useRef(new Map<number, number[]>())

  const clearTimers = useCallback((id: number) => {
    const ids = timers.current.get(id)
    if (!ids) return
    ids.forEach((timerId) => window.clearTimeout(timerId))
    timers.current.delete(id)
  }, [])

  const dismissToast = useCallback(
    (id: number) => {
      clearTimers(id)
      setToasts((current) =>
        current.map((toast) =>
          toast.id === id && !toast.exiting ? { ...toast, exiting: true } : toast,
        ),
      )
      const removeTimer = window.setTimeout(() => {
        setToasts((current) => current.filter((toast) => toast.id !== id))
        timers.current.delete(id)
      }, 300)
      timers.current.set(id, [removeTimer])
    },
    [clearTimers],
  )

  const showToast = useCallback(
    (
      message: string,
      type: ToastType = 'success',
      options: ToastOptions = {},
    ) => {
      const id = nextId++
      const item: ToastItem = {
        id,
        type,
        message,
        title: options.title ?? t(`toast_${type}`),
        actions: options.actions,
        exiting: false,
      }
      setToasts((current) => [...current, item])

      const duration = options.duration ?? DEFAULT_DURATION[type]
      if (duration > 0) {
        const timerId = window.setTimeout(() => dismissToast(id), duration)
        timers.current.set(id, [timerId])
      }

      return id
    },
    [dismissToast, t],
  )

  const dismissAll = useCallback(() => {
    setToasts((current) => current.map((toast) => ({ ...toast, exiting: true })))
    const timerId = window.setTimeout(() => setToasts([]), 300)
    timers.current.set(-1, [timerId])
  }, [])

  useEffect(() => {
    const map = timers.current
    return () => {
      map.forEach((ids) => ids.forEach((id) => window.clearTimeout(id)))
      map.clear()
    }
  }, [])

  const value = useMemo(
    () => ({ showToast, dismissToast, dismissAll }),
    [showToast, dismissToast, dismissAll],
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className={styles.viewport}>
        {toasts.map((toast) => {
          const Icon = ICONS[toast.type]
          return (
            <div
              key={toast.id}
              role="status"
              className={cn(
                styles.toast,
                toast.exiting ? styles.toastExiting : 'u-fade-up',
              )}
            >
              <div className={styles.header}>
                <span className={cn(styles.accent, ACCENTS[toast.type])}>
                  <Icon className={styles.accentIcon} aria-hidden="true" />
                </span>
                <div className={styles.body}>
                  <p className={styles.title}>{toast.title}</p>
                  <p className={styles.message}>{toast.message}</p>
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(toast.id)}
                  className={styles.close}
                  aria-label={t('close_btn')}
                >
                  <X className={styles.closeIcon} />
                </button>
              </div>
              {toast.actions && toast.actions.length > 0 && (
                <div className={styles.actions}>
                  {toast.actions.map((action) => (
                    <button
                      key={action.label}
                      type="button"
                      className={cn(
                        styles.action,
                        ACTION_CLASSES[action.variant ?? 'primary'],
                      )}
                      onClick={() => {
                        dismissToast(toast.id)
                        action.onClick()
                      }}
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
