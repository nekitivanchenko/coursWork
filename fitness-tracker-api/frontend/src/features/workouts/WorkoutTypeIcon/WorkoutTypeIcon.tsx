import type { WorkoutType } from '@/types/api'
import { WORKOUT_META } from '../workoutMeta'
import styles from './WorkoutTypeIcon.module.scss'

const TONE_CLASS: Record<string, string> = {
  rose: styles.toneRose,
  volt: styles.toneVolt,
  violet: styles.toneViolet,
  fuchsia: styles.toneFuchsia,
  amber: styles.toneAmber,
  sky: styles.toneSky,
  cyan: styles.toneCyan,
  orange: styles.toneOrange,
  emerald: styles.toneEmerald,
  teal: styles.toneTeal,
  lime: styles.toneLime,
  red: styles.toneRed,
  pink: styles.tonePink,
  neutral: styles.toneNeutral,
}

export function WorkoutTypeIcon({
  type,
  size = 'md',
}: {
  type: WorkoutType
  size?: 'sm' | 'md'
}) {
  const meta = WORKOUT_META[type] ?? WORKOUT_META.OTHER
  const Icon = meta.icon

  return (
    <span
      className={`${styles.badge} ${styles[size]} ${TONE_CLASS[meta.tone]}`}
    >
      <Icon className={styles.icon} aria-hidden="true" />
    </span>
  )
}
