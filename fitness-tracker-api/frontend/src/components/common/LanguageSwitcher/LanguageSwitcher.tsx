import { useI18n } from '@/i18n/I18nProvider'
import { LANGUAGES } from '@/i18n/translations'
import { cn } from '@/utils/cn'
import styles from './LanguageSwitcher.module.scss'

export function LanguageSwitcher({ className }: { className?: string }) {
  const { lang, setLang } = useI18n()

  return (
    <div
      className={cn(styles.switcher, className)}
      role="group"
      aria-label="Language"
    >
      {LANGUAGES.map((language) => {
        const active = language.code === lang
        return (
          <button
            key={language.code}
            type="button"
            onClick={() => setLang(language.code)}
            aria-pressed={active}
            title={language.label}
            className={cn(styles.option, active && styles.optionActive)}
          >
            {language.symbol}
          </button>
        )
      })}
    </div>
  )
}
