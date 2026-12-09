import { cn } from '@/utils/cn'
import styles from './Skeleton.module.scss'

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn(styles.skeleton, className)} aria-hidden="true" />
}
