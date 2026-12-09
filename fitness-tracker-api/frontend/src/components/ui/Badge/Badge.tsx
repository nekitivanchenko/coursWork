import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'
import styles from './Badge.module.scss'

type Tone = 'neutral' | 'volt' | 'danger' | 'sky' | 'violet' | 'amber'

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode
  tone?: Tone
  className?: string
}) {
  return (
    <span className={cn(styles.badge, styles[tone], className)}>
      {children}
    </span>
  )
}
