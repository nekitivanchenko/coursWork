import {
  AlertTriangle,
  Clock,
  Dumbbell,
  Flame,
  ShieldAlert,
  Trash2,
  User,
} from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiRequest, tokenStore } from '@/services/api/client'
import { useQuery } from '@/services/api/query'
import { useAuth } from '@/features/auth/AuthContext'
import { getTokenSubject } from '@/features/auth/token'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { PageHeader } from '@/components/ui/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/common/ToastProvider'
import { useI18n } from '@/i18n/I18nProvider'
import type { UserResponse, WorkoutResponse } from '@/types/api'
import { localeFor } from '@/utils/format'
import { cn } from '@/utils/cn'
import styles from './ProfilePage.module.scss'

export function ProfilePage() {
  const { t, lang } = useI18n()
  const { showToast } = useToast()
  const { signOut } = useAuth()
  const navigate = useNavigate()

  const usersQuery = useQuery<UserResponse[]>('users', () =>
    apiRequest<UserResponse[]>('/api/v1/users'),
  )
  const workoutsQuery = useQuery<WorkoutResponse[]>('workouts', () =>
    apiRequest<WorkoutResponse[]>('/api/v1/workouts'),
  )

  const workouts = workoutsQuery.data ?? []
  const subject = getTokenSubject(tokenStore.accessToken ?? '')
  const user =
    usersQuery.data?.find((entry) => entry.email === subject) ?? null

  const loading = usersQuery.isLoading || workoutsQuery.isLoading
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'ROLE_ADMIN'
  const totalCalories = workouts.reduce(
    (sum, workout) => sum + workout.caloriesBurned,
    0,
  )
  const totalMinutes = workouts.reduce(
    (sum, workout) => sum + workout.durationMinutes,
    0,
  )
  const initial = (user?.username ?? user?.email ?? 'U').charAt(0).toUpperCase()

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const deleteAccount = async () => {
    if (!user) return
    setDeleting(true)
    try {
      await apiRequest(`/api/v1/users/${user.id}`, { method: 'DELETE' })
      showToast(t('account_deleted'), 'success')
      setConfirmOpen(false)
      signOut()
      navigate('/', { replace: true })
    } catch {
      showToast(t('delete_error'), 'error')
    } finally {
      setDeleting(false)
    }
  }

  const stats = [
    {
      icon: Dumbbell,
      label: t('total_workouts_label'),
      value: workouts.length.toLocaleString(localeFor(lang)),
      tone: styles.toneVolt,
    },
    {
      icon: Flame,
      label: t('total_calories_stats_label'),
      value: totalCalories.toLocaleString(localeFor(lang)),
      tone: styles.toneOrange,
    },
    {
      icon: Clock,
      label: t('total_minutes_stats_label'),
      value: totalMinutes.toLocaleString(localeFor(lang)),
      tone: styles.toneSky,
    },
  ]

  return (
    <div className={styles.page}>
      <PageHeader title={t('nav_profile')} subtitle={t('profile_subtitle')} />

      <div className={styles.layout}>
        <section className={cn(styles.profileCard, 'card', 'u-fade-up')}>
          <div className={styles.profileCover}>
            <div aria-hidden="true" className={styles.coverGrid} />
            <div aria-hidden="true" className={styles.coverGlow} />
          </div>
          <div className={styles.profileBody}>
            <div className={styles.identity}>
              <span className={styles.avatar}>
                {loading ? (
                  <User className={styles.avatarSkeletonIcon} />
                ) : (
                  initial
                )}
              </span>
              <h2 className={styles.profileName}>
                {loading ? '…' : (user?.username ?? '—')}
              </h2>
              <p className={styles.profileEmail}>
                {loading ? '…' : (user?.email ?? '—')}
              </p>
              {!loading && user && (
                <Badge
                  tone={isAdmin ? 'violet' : 'neutral'}
                  className={styles.roleBadge}
                >
                  {isAdmin ? t('admin_badge') : t('user_badge')}
                </Badge>
              )}
            </div>
          </div>
        </section>

        <div className={styles.rightColumn}>
          <section className={cn(styles.card, styles.statsCard, 'u-fade-up')}>
            <h2 className={styles.cardTitle}>{t('stats_title')}</h2>
            <div className={styles.statsGrid}>
              {stats.map((stat) => (
                <div key={stat.label} className={styles.stat}>
                  <span className={cn(styles.statIconBadge, stat.tone)}>
                    <stat.icon className={styles.statIcon} aria-hidden="true" />
                  </span>
                  {loading ? (
                    <Skeleton className={styles.statSkeleton} />
                  ) : (
                    <p className={styles.statValue}>{stat.value}</p>
                  )}
                  <p className={styles.statLabel}>{stat.label}</p>
                </div>
              ))}
            </div>
          </section>

          <section className={cn(styles.card, styles.detailsCard, 'u-fade-up')}>
            <h2 className={styles.cardTitle}>{t('account_info')}</h2>
            <dl className={styles.detailsList}>
              <div className={styles.detailRow}>
                <dt className={styles.detailTerm}>{t('user_id')}</dt>
                <dd className={styles.detailValue}>
                  {loading ? '…' : (user?.id ?? '—')}
                </dd>
              </div>
              <div className={styles.detailRow}>
                <dt className={styles.detailTerm}>{t('email_label')}</dt>
                <dd className={styles.detailValue}>
                  {loading ? '…' : (user?.email ?? '—')}
                </dd>
              </div>
              <div className={styles.detailRow}>
                <dt className={styles.detailTerm}>{t('privileges_label')}</dt>
                <dd className={styles.detailValueRow}>
                  {loading || !user ? (
                    <span className={styles.detailValue}>—</span>
                  ) : (
                    <>
                      <Badge tone={isAdmin ? 'violet' : 'neutral'}>
                        {isAdmin ? t('admin_badge') : t('user_badge')}
                      </Badge>
                      <span className={styles.detailNote}>
                        {isAdmin ? t('admin_desc') : t('user_desc')}
                      </span>
                    </>
                  )}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>

      <section className={cn(styles.dangerCard, 'card', 'u-fade-up')}>
        <div className={styles.dangerRow}>
          <div className={styles.dangerInfo}>
            <span className={styles.dangerIconBadge}>
              <ShieldAlert className={styles.dangerIcon} aria-hidden="true" />
            </span>
            <div>
              <h2 className={styles.dangerTitle}>{t('danger_zone')}</h2>
              <p className={styles.dangerText}>{t('danger_zone_desc')}</p>
            </div>
          </div>
          <Button
            variant="danger"
            leftIcon={<Trash2 className={styles.btnIcon} />}
            disabled={!user}
            onClick={() => setConfirmOpen(true)}
            className={styles.dangerButton}
          >
            {t('delete_account')}
          </Button>
        </div>
      </section>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={t('confirm_title')}
        description={t('confirm_message')}
        size="sm"
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => setConfirmOpen(false)}
              className={styles.cancelButton}
            >
              {t('confirm_no')}
            </Button>
            <Button
              variant="danger"
              loading={deleting}
              onClick={() => {
                void deleteAccount()
              }}
            >
              {t('confirm_yes')}
            </Button>
          </>
        }
      >
        <div className={styles.modalWarning}>
          <AlertTriangle
            className={styles.modalWarningIcon}
            aria-hidden="true"
          />
          <span>{t('delete_warning')}</span>
        </div>
      </Modal>
    </div>
  )
}
