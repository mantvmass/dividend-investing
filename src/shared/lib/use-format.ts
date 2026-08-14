import { useMemo } from 'react'
import { useLanguage } from '@/shared/i18n'
import {
  formatCompact,
  formatMoney,
  formatNumber,
  formatPercent,
  formatSignedMoney,
  formatYears,
} from './format'

/** Every formatter, already bound to the active language. */
export function useFormat() {
  const { locale } = useLanguage()

  return useMemo(
    () => ({
      locale,
      money: (value: number, digits = 0) => formatMoney(value, locale, digits),
      signedMoney: (value: number, digits = 0) => formatSignedMoney(value, locale, digits),
      compact: (value: number) => formatCompact(value, locale),
      number: (value: number, digits = 0) => formatNumber(value, locale, digits),
      percent: (value: number | null, digits = 2) => formatPercent(value, locale, digits),
      years: (value: number | null) => formatYears(value, locale),
    }),
    [locale],
  )
}
