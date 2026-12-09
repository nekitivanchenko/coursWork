import { HeartPulse } from 'lucide-react'
import { cn } from '@/utils/cn'
import styles from './Brand.module.scss'

export function Brand({
  compact = false,
  className,
}: {
  compact?: boolean
  className?: string
}) {
  return (
    <span className={cn(styles.brand, className)}>
      <span className={cn(styles.mark, compact ? styles.compact : styles.regular)}>
        <HeartPulse
          className={compact ? styles.iconCompact : styles.icon}
          aria-hidden="true"
        />
      </span>
      <span className={styles.text}>
        <span className={styles.title}>Fitness</span>
        <span className={styles.subtitle}>Tracker</span>
      </span>
    </span>
  )
}
