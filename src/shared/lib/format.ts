export const CURRENCY = 'THB'

const cache = new Map<string, Intl.NumberFormat>()

function formatter(locale: string, options: Intl.NumberFormatOptions) {
  const key = locale + JSON.stringify(options)
  let found = cache.get(key)
  if (!found) {
    found = new Intl.NumberFormat(locale, options)
    cache.set(key, found)
  }
  return found
}

export function formatMoney(value: number, locale: string, fractionDigits = 0) {
  if (!Number.isFinite(value)) return '—'
  return formatter(locale, {
    style: 'currency',
    currency: CURRENCY,
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value)
}

/** Axis labels and tight spaces: 1.2M instead of 1,200,000. */
export function formatCompact(value: number, locale: string) {
  if (!Number.isFinite(value)) return '—'
  return formatter(locale, {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value)
}

export function formatNumber(value: number, locale: string, fractionDigits = 0) {
  if (!Number.isFinite(value)) return '—'
  return formatter(locale, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value)
}

/** Takes a percentage, so 4.5 renders as "4.50%". */
export function formatPercent(value: number | null, locale: string, fractionDigits = 2) {
  if (value === null || !Number.isFinite(value)) return '—'
  return (
    formatter(locale, {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(value) + '%'
  )
}

export function formatSignedMoney(value: number, locale: string, fractionDigits = 0) {
  const sign = value > 0 ? '+' : ''
  return sign + formatMoney(value, locale, fractionDigits)
}

/** "3.4 ปี" style durations get their own rounding rule. */
export function formatYears(value: number | null, locale: string) {
  if (value === null || !Number.isFinite(value)) return '—'
  return formatNumber(value, locale, value < 10 ? 1 : 0)
}

const THAI_DIGITS = '๐๑๒๓๔๕๖๗๘๙'

/**
 * Reads whatever a person typed into a number field: grouped digits, a stray
 * currency symbol, spaces, even Thai numerals. Returns NaN when there is no
 * number in there at all, so callers can decide what an empty field means.
 */
export function parseNumber(raw: string): number {
  if (!raw) return Number.NaN

  let normalised = ''
  for (const char of raw) {
    const thaiIndex = THAI_DIGITS.indexOf(char)
    if (thaiIndex >= 0) {
      normalised += String(thaiIndex)
    } else if (/[0-9.-]/.test(char)) {
      normalised += char
    }
  }

  if (!normalised || normalised === '-' || normalised === '.') return Number.NaN
  return Number.parseFloat(normalised)
}
