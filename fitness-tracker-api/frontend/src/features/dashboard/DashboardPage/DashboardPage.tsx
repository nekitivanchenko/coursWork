import { AlertCircle, ChevronRight, Clock, Dumbbell, Flame, Plus } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '@/services/api/client'
import { useQuery } from '@/services/api/query'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { StatCard } from '@/components/ui/StatCard'
import { useToast } from '@/components/common/ToastProvider'
import { useI18n } from '@/i18n/I18nProvider'
import { cn } from '@/utils/cn'
import { WORKOUT_TYPE_LABEL_KEY, type WorkoutResponse } from '@/types/api'
import { formatDateTime, localeFor } from '@/utils/format'
import { WorkoutTypeIcon } from '@/features/workouts/WorkoutTypeIcon'
import styles from './DashboardPage.module.scss'

function startOfDay(date: Date): Date {
  const copy = new Date(date)
  copy.setHours(0, 0, 0, 0)
  return copy
}

export function DashboardPage() {
  const { t, lang } = useI18n()
  const { showToast } = useToast()

  const { data, isLoading, error, refetch, isFetching } = useQuery<
    WorkoutResponse[]
  >('workouts', () => apiRequest<WorkoutResponse[]>('/api/v1/workouts'))

  const workouts = useMemo(() => data ?? [], [data])

  const totals = useMemo(() => {
    const totalWorkouts = workouts.length
    const totalCalories = workouts.reduce(
      (sum, workout) => sum + workout.caloriesBurned,
      0,
    )
    const totalMinutes = workouts.reduce(
      (sum, workout) => sum + workout.durationMinutes,
      0,
    )
    return {
      totalWorkouts,
      totalCalories,
      totalMinutes,
      avgMinutes: totalWorkouts ? Math.round(totalMinutes / totalWorkouts) : 0,
    }
  }, [workouts])

  const week = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = startOfDay(new Date())
      date.setDate(date.getDate() - (6 - index))
      return { date, minutes: 0, calories: 0 }
    })

    workouts.forEach((workout) => {
      const day = startOfDay(new Date(workout.createdAt)).getTime()
      const slot = days.find((entry) => entry.date.getTime() === day)
      if (!slot) return
      slot.minutes += workout.durationMinutes
      slot.calories += workout.caloriesBurned
    })

    const maxMinutes = Math.max(1, ...days.map((day) => day.minutes))
    return {
      days,
      maxMinutes,
      activeDays: days.filter((d) => d.minutes > 0).length,
      todayKey: days[days.length - 1].date.getTime(),
    }
  }, [workouts])

  const weekMinutes = week.days.reduce((sum, day) => sum + day.minutes, 0)
  const weekCalories = week.days.reduce((sum, day) => sum + day.calories, 0)

  const recent = useMemo(
    () =>
      [...workouts]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        .slice(0, 5),
    [workouts],
  )

  if (error && !data) {
    return (
      <div className={cn(styles.errorCard)}>
        <div className={styles.errorInner}>
          <span className={styles.errorIconBadge}>
            <AlertCircle className={styles.errorIcon} />
          </span>
          <div>
            <p className={styles.errorTitle}>{t('something_went_wrong')}</p>
            <p className={styles.errorText}>{t('error_load')}</p>
          </div>
          <Button
            variant="secondary"
            loading={isFetching}
            onClick={() => {
              void refetch().then((result) => {
                if (!result) showToast(t('error_load'), 'error')
              })
            }}
          >
            {t('retry_btn')}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <PageHeader
        eyebrow={t('app_name')}
        title={t('dashboard_title')}
        subtitle={t('dashboard_subtitle')}
        actions={
          <Link to="/workouts" className={styles.addLink}>
            <Plus className={styles.addIcon} aria-hidden="true" />
            {t('add_btn')}
          </Link>
        }
      />

      <div className={styles.statGrid}>
        {isLoading ? (
          <>
            <Skeleton className={styles.statSkeleton} />
            <Skeleton className={styles.statSkeleton} />
            <Skeleton className={styles.statSkeleton} />
          </>
        ) : (
          <>
            <StatCard
              label={t('total_workouts_label')}
              value={totals.totalWorkouts}
              hint={`${week.activeDays} ${t('active_days_label')}`}
              icon={Dumbbell}
              delay={0}
            />
            <StatCard
              label={t('total_calories_label')}
              value={totals.totalCalories.toLocaleString(localeFor(lang))}
              unit={t('calories_short')}
              hint={`${weekCalories.toLocaleString(localeFor(lang))} ${t('calories_short')}`}
              icon={Flame}
              tone="orange"
              delay={70}
            />
            <StatCard
              label={t('total_minutes_label')}
              value={totals.totalMinutes.toLocaleString(localeFor(lang))}
              unit={t('minutes_short')}
              hint={`${totals.avgMinutes} ${t('minutes_short')} · ${t('avg_minutes_label')}`}
              icon={Clock}
              tone="sky"
              delay={140}
            />
          </>
        )}
      </div>

      <div className={styles.layout}>
        <section className={cn(styles.activityCard, 'u-fade-up')}>
          <div className={styles.sectionHead}>
            <div>
              <h2 className={styles.sectionTitle}>{t('activity_title')}</h2>
              <p className={styles.sectionSubtitle}>{t('activity_subtitle')}</p>
            </div>
            <Badge tone="volt">
              {weekMinutes} {t('minutes_short')}
            </Badge>
          </div>

          <div className={styles.chart}>
            {week.days.map((day) => {
              const ratio = day.minutes / week.maxMinutes
              const isToday = day.date.getTime() === week.todayKey
              return (
                <div key={day.date.toISOString()} className={styles.chartColumn}>
                  <span className={styles.chartValue}>{day.minutes}</span>
                  <div className={styles.chartBarWrap}>
                    <div
                      style={{
                        height:
                          day.minutes === 0
                            ? '5%'
                            : `${Math.max(10, ratio * 100)}%`,
                      }}
                      className={cn(
                        styles.chartBar,
                        day.minutes === 0 && styles.chartBarEmpty,
                      )}
                      title={`${day.minutes} ${t('minutes_short')}`}
                    />
                  </div>
                  <span
                    className={cn(
                      styles.chartLabel,
                      isToday && styles.chartLabelToday,
                    )}
                  >
                    {day.date.toLocaleDateString(localeFor(lang), {
                      weekday: 'short',
                    })}
                  </span>
                </div>
              )
            })}
          </div>

          {weekMinutes === 0 && (
            <p className={styles.chartEmptyText}>{t('no_activity_yet')}</p>
          )}
        </section>

        <section className={cn(styles.recentCard, 'u-fade-up')}>
          <div className={styles.recentHead}>
            <h2 className={styles.sectionTitle}>{t('recent_workouts_title')}</h2>
            <Link to="/workouts" className={styles.viewAll}>
              {t('view_all')}
              <ChevronRight className={styles.viewAllIcon} aria-hidden="true" />
            </Link>
          </div>

          {isLoading ? (
            <div className={styles.recentSkeletons}>
              <Skeleton className={styles.recentSkeleton} />
              <Skeleton className={styles.recentSkeleton} />
              <Skeleton className={styles.recentSkeleton} />
            </div>
          ) : recent.length === 0 ? (
            <EmptyState
              icon={Dumbbell}
              title={t('no_workouts')}
              description={t('workouts_subtitle')}
              action={
                <Link to="/workouts" className={styles.emptyLink}>
                  <Plus className={styles.emptyLinkIcon} />
                  {t('add_btn')}
                </Link>
              }
            />
          ) : (
            <ul className={styles.recentList}>
              {recent.map((workout) => (
                <li key={workout.id} className={styles.recentItem}>
                  <WorkoutTypeIcon type={workout.type} />
                  <div className={styles.recentBody}>
                    <p className={styles.recentName}>
                      {t(WORKOUT_TYPE_LABEL_KEY[workout.type] ?? workout.type)}
                    </p>
                    <p className={styles.recentDate}>
                      {formatDateTime(workout.createdAt, lang)}
                    </p>
                  </div>
                  <div className={styles.recentStats}>
                    <span className={styles.pill}>
                      {workout.durationMinutes} {t('minutes_short')}
                    </span>
                    <span className={cn(styles.pill, styles.pillCalories)}>
                      {workout.caloriesBurned} {t('calories_short')}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
