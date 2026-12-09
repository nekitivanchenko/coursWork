import {
  AlertCircle,
  ArrowRight,
  Camera,
  Dumbbell,
  Lock,
  Mail,
  TrendingUp,
  User,
} from 'lucide-react'
import { useState, useTransition, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { ApiError } from '@/services/api/client'
import { useAuth } from '@/features/auth/AuthContext'
import { Brand } from '@/components/common/Brand'
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/Field'
import { useToast } from '@/components/common/ToastProvider'
import { useI18n } from '@/i18n/I18nProvider'
import { cn } from '@/utils/cn'
import styles from './LoginPage.module.scss'

type Tab = 'login' | 'register'

const HERO_POINTS = [
  { icon: Dumbbell, key: 'hero_point_1' },
  { icon: TrendingUp, key: 'hero_point_2' },
  { icon: Camera, key: 'hero_point_3' },
] as const

export function LoginPage() {
  const { t } = useI18n()
  const { signIn, register, isAuthenticated } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [tab, setTab] = useState<Tab>('login')
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [name, setName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  const errorText = (err: unknown, fallback: string) =>
    err instanceof ApiError && err.message && !err.message.startsWith('HTTP')
      ? err.message
      : err instanceof ApiError
        ? fallback
        : t('server_error')

  const handleLogin = (event: FormEvent) => {
    event.preventDefault()
    if (pending) return
    setError(null)
    startTransition(async () => {
      try {
        await signIn(loginEmail.trim(), loginPassword)
        navigate('/dashboard', { replace: true })
      } catch (err) {
        setError(errorText(err, t('login_error')))
      }
    })
  }

  const handleRegister = (event: FormEvent) => {
    event.preventDefault()
    if (pending) return
    if (regPassword.length < 6) {
      setError(t('password_too_short'))
      return
    }
    setError(null)
    startTransition(async () => {
      try {
        await register(name.trim(), regEmail.trim(), regPassword)
        showToast(t('register_success'), 'success')
        setLoginEmail(regEmail.trim())
        setLoginPassword('')
        setName('')
        setRegEmail('')
        setRegPassword('')
        setTab('login')
      } catch (err) {
        setError(errorText(err, t('register_error')))
      }
    })
  }

  const switchTab = (next: Tab) => {
    setError(null)
    setTab(next)
  }

  return (
    <div className={styles.page}>
      <div aria-hidden="true" className={styles.blobTop} />
      <div aria-hidden="true" className={styles.blobBottom} />

      <div className={styles.shell}>
        <section className={styles.hero}>
          <Brand />
          <p className={styles.heroEyebrow}>{t('app_name')}</p>
          <h1 className={styles.heroTitle}>{t('hero_title')}</h1>
          <p className={styles.heroText}>{t('hero_subtitle')}</p>

          <ul className={styles.points}>
            {HERO_POINTS.map((point) => (
              <li key={point.key} className={styles.point}>
                <span className={styles.pointIcon}>
                  <point.icon className={styles.pointIconGlyph} aria-hidden="true" />
                </span>
                <span className={styles.pointText}>{t(point.key)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.panel}>
          <div className={styles.mobileTop}>
            <Brand compact />
            <LanguageSwitcher />
          </div>

          <div className={styles.mobileIntro}>
            <h1 className={styles.mobileTitle}>{t('hero_title')}</h1>
            <p className={styles.mobileText}>{t('hero_subtitle')}</p>
          </div>

          <div className={styles.languageRow}>
            <LanguageSwitcher />
          </div>

          <div className={cn(styles.card, 'u-fade-up')}>
            <h2 className={styles.cardTitle}>
              {tab === 'login' ? t('login_tab') : t('register_tab')}
            </h2>
            <p className={styles.cardText}>
              {tab === 'login' ? t('login_subtitle') : t('register_subtitle')}
            </p>

            <div className={styles.tabs} role="tablist">
              {(
                [
                  { id: 'login', label: t('login_tab') },
                  { id: 'register', label: t('register_tab') },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.id}
                  onClick={() => switchTab(item.id)}
                  className={cn(styles.tab, tab === item.id && styles.tabActive)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {error && (
              <div role="alert" className={styles.alert}>
                <AlertCircle className={styles.alertIcon} aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {tab === 'login' ? (
              <form onSubmit={handleLogin} className={styles.form}>
                <TextField
                  label={t('email_label')}
                  type="email"
                  required
                  autoComplete="email"
                  icon={Mail}
                  placeholder={t('email_placeholder')}
                  value={loginEmail}
                  onChange={(event) => setLoginEmail(event.target.value)}
                />
                <TextField
                  label={t('password_label')}
                  required
                  autoComplete="current-password"
                  icon={Lock}
                  revealable
                  placeholder={t('password_placeholder')}
                  value={loginPassword}
                  onChange={(event) => setLoginPassword(event.target.value)}
                />
                <Button
                  type="submit"
                  size="lg"
                  className={styles.submit}
                  loading={pending}
                  rightIcon={<ArrowRight className={styles.submitIcon} />}
                >
                  {t('login_btn')}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className={styles.form}>
                <TextField
                  label={t('name_label')}
                  required
                  autoComplete="username"
                  icon={User}
                  placeholder={t('username_placeholder')}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
                <TextField
                  label={t('email_label')}
                  type="email"
                  required
                  autoComplete="email"
                  icon={Mail}
                  placeholder={t('email_placeholder')}
                  value={regEmail}
                  onChange={(event) => setRegEmail(event.target.value)}
                />
                <TextField
                  label={t('password_label')}
                  required
                  autoComplete="new-password"
                  icon={Lock}
                  revealable
                  placeholder={t('password_hint')}
                  value={regPassword}
                  onChange={(event) => setRegPassword(event.target.value)}
                />
                <Button
                  type="submit"
                  size="lg"
                  className={styles.submit}
                  loading={pending}
                  rightIcon={<ArrowRight className={styles.submitIcon} />}
                >
                  {t('register_btn')}
                </Button>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
