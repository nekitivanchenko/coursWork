import type { LucideIcon } from 'lucide-react'
import { cn } from '@/utils/cn'
import styles from './StatCard.module.scss'

type Tone = 'volt' | 'orange' | 'sky'

export function StatCard({
  label,
  value,
  unit,
  hint,
  icon: Icon,
  tone = 'volt',
  className,
  delay = 0,
}: {
  label: string
  value: string | number
  unit?: string
  hint?: string
  icon: LucideIcon
  tone?: Tone
  className?: string
  delay?: number
}) {
  return (
    <div
      className={cn(styles.card, className)}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div aria-hidden="true" className={styles.glow} />
      <div className={styles.top}>
        <div className={styles.info}>
          <p className={styles.label}>{label}</p>
          <p className={styles.valueRow}>
            <span className={styles.value}>{value}</span>
            {unit && <span className={styles.unit}>{unit}</span>}
          </p>
          {hint && <p className={styles.hint}>{hint}</p>}
        </div>
        <span className={cn(styles.iconBadge, styles[tone])}>
          <Icon className={styles.icon} aria-hidden="true" />
        </span>
      </div>
    </div>
  )
}
