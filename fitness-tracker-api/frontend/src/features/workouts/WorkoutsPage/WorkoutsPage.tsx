import { AlertCircle, Clock, Dumbbell, Flame, Plus, Search, Trash2, X } from 'lucide-react'
import {
  useDeferredValue,
  useMemo,
  useOptimistic,
  useState,
  useTransition,
  type FormEvent,
} from 'react'
import { apiRequest } from '@/services/api/client'
import { useQuery } from '@/services/api/query'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { SelectField, TextField } from '@/components/ui/Field'
import { Modal } from '@/components/ui/Modal'
import { PageHeader } from '@/components/ui/PageHeader'
import { Skeleton } from '@/components/ui/Skeleton'
import { useToast } from '@/components/common/ToastProvider'
import { useI18n } from '@/i18n/I18nProvider'
import { cn } from '@/utils/cn'
import {
  WORKOUT_FILTER_LABEL_KEY,
  WORKOUT_TYPES,
  WORKOUT_TYPE_LABEL_KEY,
  type WorkoutResponse,
  type WorkoutType,
} from '@/types/api'
import { formatDateTime } from '@/utils/format'
import { WorkoutTypeIcon } from '../WorkoutTypeIcon'
import styles from './WorkoutsPage.module.scss'

type Filter = 'ALL' | WorkoutType

export function WorkoutsPage() {
  const { t, lang } = useI18n()
  const { showToast } = useToast()

  const { data, isLoading, error, refetch, isFetching } = useQuery<
    WorkoutResponse[]
  >('workouts', () => apiRequest<WorkoutResponse[]>('/api/v1/workouts'))

  const workouts = useMemo(() => data ?? [], [data])

  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const [filter, setFilter] = useState<Filter>('ALL')
  const [filterPending, startFilterTransition] = useTransition()
  const [deletePending, startDeleteTransition] = useTransition()
  const [optimisticWorkouts, applyOptimisticDelete] = useOptimistic(
    workouts,
    (current, id: number) => current.filter((workout) => workout.id !== id),
  )

  const [formOpen, setFormOpen] = useState(false)
  const [type, setType] = useState<WorkoutType>('CARDIO')
  const [duration, setDuration] = useState('')
  const [calories, setCalories] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const visible = useMemo(() => {
    const term = deferredQuery.trim().toLowerCase()
    return optimisticWorkouts
      .filter((workout) => filter === 'ALL' || workout.type === filter)
      .filter((workout) => {
        if (!term) return true
        const label = t(
          WORKOUT_TYPE_LABEL_KEY[workout.type] ?? workout.type,
        ).toLowerCase()
        return (
          label.includes(term) ||
          formatDateTime(workout.createdAt, lang).toLowerCase().includes(term)
        )
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
  }, [optimisticWorkouts, filter, deferredQuery, t, lang])

  const openForm = () => {
    setType('CARDIO')
    setDuration('')
    setCalories('')
    setFormError(null)
    setFormOpen(true)
  }

  const selectFilter = (next: Filter) => {
    startFilterTransition(() => setFilter(next))
  }

  const saveWorkout = async (event: FormEvent) => {
    event.preventDefault()
    const durationValue = Number.parseInt(duration, 10)
    const caloriesValue = Number.parseInt(calories, 10)

    if (Number.isNaN(durationValue) || durationValue < 1) {
      setFormError(t('min_duration_error'))
      return
    }
    if (Number.isNaN(caloriesValue) || caloriesValue < 1) {
      setFormError(t('min_calories_error'))
      return
    }

    setFormError(null)
    setSaving(true)
    try {
      await apiRequest('/api/v1/workouts', {
        method: 'POST',
        body: {
          type,
          durationMinutes: durationValue,
          caloriesBurned: caloriesValue,
        },
      })
      setFormOpen(false)
      await refetch()
      showToast(t('save_success'), 'success')
    } catch {
      showToast(t('save_error'), 'error')
    } finally {
      setSaving(false)
    }
  }

  const removeWorkout = (id: number) => {
    startDeleteTransition(async () => {
      applyOptimisticDelete(id)
      try {
        await apiRequest(`/api/v1/workouts/${id}`, { method: 'DELETE' })
        await refetch()
        showToast(t('delete_success'), 'success')
      } catch {
        showToast(t('delete_error'), 'error')
      }
    })
  }

  const askDelete = (workout: WorkoutResponse) => {
    showToast(
      `${t(WORKOUT_TYPE_LABEL_KEY[workout.type] ?? workout.type)} · ${formatDateTime(workout.createdAt, lang)}`,
      'warning',
      {
        title: t('delete_workout_title'),
        duration: 8000,
        actions: [
          {
            label: t('confirm_yes'),
            variant: 'danger',
            onClick: () => removeWorkout(workout.id),
          },
          {
            label: t('confirm_no'),
            variant: 'secondary',
            onClick: () => {},
          },
        ],
      },
    )
  }

  return (
    <div className={styles.page}>
      <PageHeader
        title={t('workouts_title')}
        subtitle={t('workouts_subtitle')}
        actions={
          <Button onClick={openForm} leftIcon={<Plus className={styles.btnIcon} />}>
            {t('add_btn')}
          </Button>
        }
      />

      <div className={cn(styles.toolbar, 'card')}>
        <div className={styles.toolbarTop}>
          <div className={styles.searchWrap}>
            <Search className={styles.searchIcon} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('search_placeholder')}
              aria-label={t('search_placeholder')}
              className={styles.searchInput}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className={styles.clearSearch}
                aria-label={t('close_btn')}
              >
                <X className={styles.clearIcon} />
              </button>
            )}
          </div>
          <Badge tone="volt" className={styles.countBadge}>
            {visible.length} / {optimisticWorkouts.length}
          </Badge>
        </div>

        <div className={styles.filters} role="group" aria-label={t('filter_title')}>
          {(['ALL', ...WORKOUT_TYPES] as const).map((filterType) => {
            const active = filter === filterType
            return (
              <button
                key={filterType}
                type="button"
                onClick={() => selectFilter(filterType)}
                aria-pressed={active}
                className={cn(styles.filter, active && styles.filterActive)}
              >
                {t(WORKOUT_FILTER_LABEL_KEY[filterType])}
              </button>
            )
          })}
        </div>
      </div>

      {error && !data ? (
        <div className={cn(styles.errorCard, 'card')}>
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
                void refetch()
              }}
            >
              {t('retry_btn')}
            </Button>
          </div>
        </div>
      ) : (
        <div className={cn(styles.list, filterPending && styles.listPending)}>
          {isLoading ? (
            <>
              <Skeleton className={styles.skeletonItem} />
              <Skeleton className={styles.skeletonItem} />
              <Skeleton className={styles.skeletonItem} />
              <Skeleton className={styles.skeletonItem} />
            </>
          ) : visible.length === 0 ? (
            <div className="card">
              <EmptyState
                icon={Dumbbell}
                title={query ? t('no_results') : t('no_workouts')}
                description={t('workouts_subtitle')}
                action={
                  !query && (
                    <Button
                      variant="soft"
                      size="sm"
                      onClick={openForm}
                      leftIcon={<Plus className={styles.btnIconSm} />}
                    >
                      {t('add_btn')}
                    </Button>
                  )
                }
              />
            </div>
          ) : (
            visible.map((workout, index) => (
              <article
                key={workout.id}
                className={cn(styles.workoutCard, 'card', 'u-fade-up')}
                style={{ animationDelay: `${Math.min(index, 6) * 40}ms` }}
              >
                <WorkoutTypeIcon type={workout.type} size="sm" />

                <div className={styles.workoutBody}>
                  <h3 className={styles.workoutName}>
                    {t(WORKOUT_TYPE_LABEL_KEY[workout.type] ?? workout.type)}
                  </h3>
                  <div className={styles.meta}>
                    <span>{formatDateTime(workout.createdAt, lang)}</span>
                    <span className={styles.metaItem}>
                      <Clock className={styles.metaIcon} aria-hidden="true" />
                      {workout.durationMinutes} {t('minutes_short')}
                    </span>
                    <span className={styles.metaItem}>
                      <Flame
                        className={cn(styles.metaIcon, styles.flameIcon)}
                        aria-hidden="true"
                      />
                      {workout.caloriesBurned} {t('calories_short')}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={deletePending}
                  onClick={() => askDelete(workout)}
                  className={styles.deleteButton}
                  aria-label={`${t('delete_btn')}: ${t(
                    WORKOUT_TYPE_LABEL_KEY[workout.type] ?? workout.type,
                  )}`}
                >
                  <Trash2 className={styles.deleteIcon} />
                </button>
              </article>
            ))
          )}
        </div>
      )}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={t('new_workout')}
        description={t('new_workout_subtitle')}
        footer={
          <>
            <Button
              variant="ghost"
              onClick={() => setFormOpen(false)}
              className={styles.cancelButton}
            >
              {t('cancel_btn')}
            </Button>
            <Button type="submit" form="workout-form" loading={saving}>
              {t('save_btn')}
            </Button>
          </>
        }
      >
        <form id="workout-form" onSubmit={saveWorkout} className={styles.form}>
          <SelectField
            label={t('type_label')}
            value={type}
            onChange={(event) => setType(event.target.value as WorkoutType)}
          >
            {WORKOUT_TYPES.map((workoutType) => (
              <option key={workoutType} value={workoutType}>
                {t(WORKOUT_TYPE_LABEL_KEY[workoutType])}
              </option>
            ))}
          </SelectField>

          <div className={styles.formGrid}>
            <TextField
              label={t('duration_label')}
              type="number"
              min={1}
              inputMode="numeric"
              icon={Clock}
              placeholder={t('duration_placeholder')}
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
            />
            <TextField
              label={t('calories_label')}
              type="number"
              min={1}
              inputMode="numeric"
              icon={Flame}
              placeholder={t('calories_placeholder')}
              value={calories}
              onChange={(event) => setCalories(event.target.value)}
            />
          </div>

          {formError && (
            <p role="alert" className={styles.formError}>
              {formError}
            </p>
          )}
        </form>
      </Modal>
    </div>
  )
}
