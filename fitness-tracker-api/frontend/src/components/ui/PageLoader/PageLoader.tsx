import { Loader2 } from 'lucide-react'
import { useI18n } from '@/i18n/I18nProvider'
import styles from './PageLoader.module.scss'

export function PageLoader() {
  const { t } = useI18n()

  return (
    <div
      className={styles.loader}
      role="status"
      aria-label={t('loading_text')}
    >
      <Loader2 className={styles.spinner} aria-hidden="true" />
    </div>
  )
}
