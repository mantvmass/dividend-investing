import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { MAX_PROJECTION_YEARS, clamp, type PaymentFrequency } from '@/shared/lib/finance'

export type ProjectionForm = {
  principal: number
  yieldPct: number
  taxable: boolean
  taxRatePct: number
  growthPct: number
  frequency: PaymentFrequency
  contribution: number
  drip: boolean
  years: number
}

/** Sensible starting point for a Thai dividend portfolio. */
export const DEFAULT_FORM: ProjectionForm = {
  principal: 1_000_000,
  yieldPct: 5,
  taxable: true,
  taxRatePct: 10,
  growthPct: 3,
  frequency: 2,
  contribution: 120_000,
  drip: true,
  years: 20,
}

/** Short query keys, so a shared link stays readable. */
const KEYS: Record<keyof ProjectionForm, string> = {
  principal: 'p',
  yieldPct: 'y',
  taxable: 'tx',
  taxRatePct: 'tr',
  growthPct: 'g',
  frequency: 'f',
  contribution: 'c',
  drip: 'dr',
  years: 'n',
}

const FREQUENCIES: PaymentFrequency[] = [1, 2, 4, 12]

function readNumber(params: URLSearchParams, key: string, fallback: number) {
  const raw = params.get(key)
  if (raw === null) return fallback
  const parsed = Number.parseFloat(raw)
  return Number.isFinite(parsed) ? parsed : fallback
}

function readBoolean(params: URLSearchParams, key: string, fallback: boolean) {
  const raw = params.get(key)
  if (raw === null) return fallback
  return raw === '1'
}

function parseForm(params: URLSearchParams): ProjectionForm {
  const frequency = readNumber(params, KEYS.frequency, DEFAULT_FORM.frequency)

  return {
    principal: clamp(readNumber(params, KEYS.principal, DEFAULT_FORM.principal), 0, 1e12),
    yieldPct: clamp(readNumber(params, KEYS.yieldPct, DEFAULT_FORM.yieldPct), 0, 30),
    taxable: readBoolean(params, KEYS.taxable, DEFAULT_FORM.taxable),
    taxRatePct: clamp(readNumber(params, KEYS.taxRatePct, DEFAULT_FORM.taxRatePct), 0, 50),
    growthPct: clamp(readNumber(params, KEYS.growthPct, DEFAULT_FORM.growthPct), 0, 20),
    frequency: FREQUENCIES.includes(frequency as PaymentFrequency)
      ? (frequency as PaymentFrequency)
      : DEFAULT_FORM.frequency,
    contribution: clamp(readNumber(params, KEYS.contribution, DEFAULT_FORM.contribution), 0, 1e12),
    drip: readBoolean(params, KEYS.drip, DEFAULT_FORM.drip),
    years: Math.round(clamp(readNumber(params, KEYS.years, DEFAULT_FORM.years), 1, MAX_PROJECTION_YEARS)),
  }
}

function serialise(value: string | number | boolean) {
  return typeof value === 'boolean' ? (value ? '1' : '0') : String(value)
}

/**
 * The form lives in the query string, so every set of assumptions is a link
 * someone can paste to a friend and land on exactly the same numbers.
 */
export function useProjectionState() {
  const [params, setParams] = useSearchParams()

  const form = useMemo(() => parseForm(params), [params])

  /*
   * Always takes a patch rather than a single key.
   *
   * `setSearchParams` builds the next params from the search params of the
   * render it was created in, not from whatever a previous call in the same
   * handler just wrote. Two calls in one event therefore both start from the
   * same base and the last one silently discards the first. Writing every
   * changed field in one call is the only safe shape.
   */
  const update = useCallback(
    (patch: Partial<ProjectionForm>) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          for (const [key, value] of Object.entries(patch)) {
            if (value === undefined) continue
            next.set(KEYS[key as keyof ProjectionForm], serialise(value))
          }
          return next
        },
        { replace: true, preventScrollReset: true },
      )
    },
    [setParams],
  )

  const reset = useCallback(() => {
    setParams(new URLSearchParams(), { replace: true, preventScrollReset: true })
  }, [setParams])

  return { form, update, reset }
}
