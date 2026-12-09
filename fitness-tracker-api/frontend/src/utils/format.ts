import type { Lang } from '../i18n/translations'

export function localeFor(lang: Lang): string {
  if (lang === 'ru') return 'ru-RU'
  if (lang === 'zh') return 'zh-CN'
  return 'en-US'
}

export function formatDateTime(value: string, lang: Lang): string {
  return new Date(value).toLocaleString(localeFor(lang))
}

export function formatDate(value: string, lang: Lang): string {
  return new Date(value).toLocaleDateString(localeFor(lang))
}
