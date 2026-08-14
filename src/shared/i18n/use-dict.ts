import { useTranslation } from 'react-i18next'
import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES, dictionaries, type Language } from './config'
import type { Dictionary } from './locales/th'

function normalise(language: string | undefined): Language {
  const base = (language ?? '').split('-')[0]
  return SUPPORTED_LANGUAGES.includes(base as Language) ? (base as Language) : DEFAULT_LANGUAGE
}

/**
 * The whole translation object for the active language.
 *
 * Reading `d.dividend.fields.principal.label` instead of `t('dividend...')`
 * keeps every string checked by the compiler, so a key that only exists in one
 * language is a build error rather than a blank label at runtime.
 */
export function useDict(): Dictionary {
  const { i18n } = useTranslation()
  return dictionaries[normalise(i18n.language)]
}

export function useLanguage() {
  const { i18n } = useTranslation()
  const language = normalise(i18n.language)

  return {
    language,
    /** BCP 47 tag for Intl formatting. */
    locale: language === 'th' ? 'th-TH' : 'en-US',
    setLanguage: (next: Language) => {
      void i18n.changeLanguage(next)
    },
  }
}
