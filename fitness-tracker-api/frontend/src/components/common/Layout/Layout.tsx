import { Dumbbell, FlaskConical, Image as ImageIcon, LayoutDashboard, LogOut, User } from 'lucide-react'
import { Suspense } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '@/features/auth/AuthContext'
import { getTokenSubject } from '@/features/auth/token'
import { useI18n } from '@/i18n/I18nProvider'
import { cn } from '@/utils/cn'
import { Brand } from '../Brand'
import { LanguageSwitcher } from '../LanguageSwitcher'
import { SessionWatcher } from '../SessionWatcher'
import styles from './Layout.module.scss'
import { Button } from '@/components/ui/Button'
import { PageLoader } from '@/components/ui/PageLoader'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'nav_home', icon: LayoutDashboard },
  { to: '/workouts', label: 'nav_workouts', icon: Dumbbell },
  { to: '/media', label: 'nav_media', icon: ImageIcon },
  { to: '/profile', label: 'nav_profile', icon: User },
  { to: '/tests', label: 'nav_tests', icon: FlaskConical },
] as const

export function Layout() {
  const { t } = useI18n()
  const { signOut, token } = useAuth()
  const navigate = useNavigate()

  const email = getTokenSubject(token ?? '') ?? ''
  const initial = (email[0] ?? 'U').toUpperCase()

  const logout = () => {
    signOut()
    navigate('/', { replace: true })
  }

  return (
    <div className={styles.root}>
      <SessionWatcher />

      <aside className={styles.sidebar}>
        <Link to="/dashboard" className={styles.brandLink} aria-label={t('nav_home')}>
          <Brand />
        </Link>

        <nav className={styles.nav}>
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(styles.navLink, isActive && styles.navLinkActive)
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(styles.navIndicator, isActive && styles.visible)}
                  />
                  <item.icon className={styles.navIcon} aria-hidden="true" />
                  <span>{t(item.label)}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className={styles.sidebarFooter}>
          <LanguageSwitcher className={styles.languageSwitcher} />

          <div className={styles.userCard}>
            <span className={styles.avatar}>{initial}</span>
            <div className={styles.userMeta}>
              <p className={styles.userEmail}>{email || t('nav_profile')}</p>
              <p className={styles.userRole}>{t('nav_profile')}</p>
            </div>
          </div>

          <Button
            variant="secondary"
            size="sm"
            className={styles.logoutButton}
            leftIcon={<LogOut className={styles.logoutIcon} />}
            onClick={logout}
          >
            {t('logout_btn')}
          </Button>
        </div>
      </aside>

      <header className={styles.mobileHeader}>
        <Link to="/dashboard" aria-label={t('nav_home')}>
          <Brand compact />
        </Link>
        <div className={styles.mobileActions}>
          <LanguageSwitcher />
          <button
            type="button"
            onClick={logout}
            className={styles.iconButton}
            aria-label={t('logout_btn')}
          >
            <LogOut className={styles.iconButtonIcon} />
          </button>
        </div>
      </header>

      <div className={styles.content}>
        <main className={styles.main}>
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      <nav className={styles.bottomNav}>
        <div className={styles.bottomInner}>
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(styles.bottomLink, isActive && styles.bottomLinkActive)
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      styles.bottomIcon,
                      isActive && styles.bottomIconActive,
                    )}
                  >
                    <item.icon className={styles.navIcon} aria-hidden="true" />
                  </span>
                  <span className={styles.bottomLabel}>{t(item.label)}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
