import { clamp } from './projection'
import { monthlyRate } from './rates'

export type FundInput = {
  principal: number
  monthly: number
  /** Return of the underlying assets before the fund's fees, in percent. */
  grossReturnPct: number
  /** Total expense ratio, in percent a year. */
  feePct: number
  /** Front end load, in percent on top of NAV. */
  frontLoadPct: number
  years: number
}

/** Value at the end of each year. Contributions land at the end of a month. */
export function fundSchedule(input: FundInput): number[] {
  const years = clamp(Math.round(input.years), 1, 60)
  const netAnnualPct =
    ((1 + input.grossReturnPct / 100) * (1 - clamp(input.feePct, 0, 100) / 100) - 1) * 100
  const rate = monthlyRate(netAnnualPct)
  const load = 1 + Math.max(0, input.frontLoadPct) / 100

  let balance = input.principal / load
  return Array.from({ length: years }, () => {
    for (let month = 0; month < 12; month++) {
      balance = balance * (1 + rate) + input.monthly / load
    }
    return balance
  })
}

/** Compound annual growth rate, in percent. */
export function cagrPct(start: number, end: number, years: number): number | null {
  if (start <= 0 || years <= 0 || end < 0) return null
  const value = (Math.pow(end / start, 1 / years) - 1) * 100
  return Number.isFinite(value) ? value : null
}
