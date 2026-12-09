import { Clock } from 'lucide-react'
import { useCallback, useEffect, useRef } from 'react'
import { useAuth } from '@/features/auth/AuthContext'
import { getTokenExpiry } from '@/features/auth/token'
import { useI18n } from '@/i18n/I18nProvider'
import { Button } from '@/components/ui/Button'
import { useToast } from '../ToastProvider'
import styles from './SessionWatcher.module.scss'

const FIVE_MINUTES = 5 * 60 * 1000

export function SessionWatcher() {
  const { token, expired, markExpired, signOut, extendSession } = useAuth()
  const { t } = useI18n()
  const { showToast, dismissToast } = useToast()

  const warningIdRef = useRef<number | null>(null)
  const warningResetRef = useRef<number | null>(null)
  const timersRef = useRef<{ warning: number | null; expire: number | null }>({
    warning: null,
    expire: null,
  })

  const clearTimers = useCallback(() => {
    const timers = timersRef.current
    if (timers.warning !== null) window.clearTimeout(timers.warning)
    if (timers.expire !== null) window.clearTimeout(timers.expire)
    timers.warning = null
    timers.expire = null
  }, [])

  const clearWarning = useCallback(() => {
    if (warningResetRef.current !== null) {
      window.clearTimeout(warningResetRef.current)
      warningResetRef.current = null
    }
    if (warningIdRef.current !== null) {
      dismissToast(warningIdRef.current)
      warningIdRef.current = null
    }
  }, [dismissToast])

  const handleExtend = useCallback(async () => {
    const ok = await extendSession()
    clearWarning()
    if (ok) {
      showToast(t('session_extended_msg'), 'success', {
        title: t('session_extended'),
      })
    } else {
      showToast(t('session_extend_error'), 'error')
    }
  }, [clearWarning, extendSession, showToast, t])

  const showWarning = useCallback(() => {
    if (warningIdRef.current !== null) return
    if (!token) return

    const id = showToast(t('session_warning_msg'), 'warning', {
      title: t('session_warning_title'),
      duration: 15000,
      actions: [
        {
          label: t('extend_session'),
          variant: 'primary',
          onClick: () => {
            void handleExtend()
          },
        },
        {
          label: t('close_btn'),
          variant: 'secondary',
          onClick: () => {
            if (warningResetRef.current !== null) {
              window.clearTimeout(warningResetRef.current)
              warningResetRef.current = null
            }
            warningIdRef.current = null
          },
        },
      ],
    })

    warningIdRef.current = id
    warningResetRef.current = window.setTimeout(() => {
      warningIdRef.current = null
      warningResetRef.current = null
    }, 15100)
  }, [handleExtend, showToast, t, token])

  useEffect(() => {
    clearTimers()
    clearWarning()
    if (!token) return

    const expiresAt = getTokenExpiry(token)
    if (!expiresAt) return

    const timeLeft = expiresAt - Date.now()

    const handleExpiry = async () => {
      const ok = await extendSession()
      if (!ok) markExpired()
    }

    if (timeLeft <= 0) {
      void handleExpiry()
      return
    }

    timersRef.current.expire = window.setTimeout(() => {
      void handleExpiry()
    }, timeLeft)

    if (timeLeft > FIVE_MINUTES) {
      timersRef.current.warning = window.setTimeout(
        () => showWarning(),
        timeLeft - FIVE_MINUTES,
      )
    } else {
      showWarning()
    }

    return () => {
      clearTimers()
      clearWarning()
    }
  }, [token, markExpired, extendSession, showWarning, clearTimers, clearWarning])

  useEffect(() => {
    if (!expired) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [expired])

  if (!expired) return null

  return (
    <div className={styles.overlay}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label={t('session_expired_title')}
        className={styles.dialog}
      >
        <div className={styles.header}>
          <span className={styles.iconBadge}>
            <Clock className={styles.icon} aria-hidden="true" />
          </span>
          <h3 className={styles.title}>{t('session_expired_title')}</h3>
        </div>
        <p className={styles.message}>{t('session_expired_msg')}</p>
        <div className={styles.footer}>
          <Button onClick={signOut}>{t('close_btn')}</Button>
        </div>
      </div>
    </div>
  )
}
