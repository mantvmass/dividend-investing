import { yearsToTarget } from './compound'

export type FireInput = {
  /** What you spend in a year, today. */
  annualExpense: number
  /** Safe withdrawal rate, in percent. */
  withdrawalRatePct: number
  currentPortfolio: number
  /** Stays the same amount every month; it does not rise with inflation. */
  monthlyContribution: number
  /** Annual return before inflation, in percent. */
  annualReturnPct: number
  /** Annual inflation, in percent. */
  inflationPct: number
}

export type FireResult = {
  /** Portfolio needed, in today's money. */
  fireNumber: number | null
  /** Portfolio needed at the point you actually get there, inflated. */
  fireNumberAtTarget: number | null
  yearsToFire: number | null
  /** Income the target portfolio throws off each month, in today's money. */
  monthlyIncomeAtFire: number
  /** Real return after inflation, in percent. */
  realReturnPct: number
  coveragePct: number
}

/**
 * The target is set in today's money and rises with inflation, while the
 * portfolio grows at the full return on savings that stay flat.
 */
export function planFire(input: FireInput): FireResult {
  const swr = input.withdrawalRatePct / 100
  const fireNumber = swr > 0 ? input.annualExpense / swr : null

  const realReturnPct =
    ((1 + input.annualReturnPct / 100) / (1 + input.inflationPct / 100) - 1) * 100

  const years =
    fireNumber === null
      ? null
      : yearsToTarget({
          target: fireNumber,
          principal: input.currentPortfolio,
          contribution: input.monthlyContribution,
          annualReturnPct: input.annualReturnPct,
          inflationPct: input.inflationPct,
          periodsPerYear: 12,
        })

  return {
    fireNumber,
    fireNumberAtTarget:
      fireNumber === null || years === null
        ? null
        : fireNumber * Math.pow(1 + input.inflationPct / 100, years),
    yearsToFire: years,
    monthlyIncomeAtFire: input.annualExpense / 12,
    realReturnPct,
    coveragePct:
      fireNumber && fireNumber > 0 ? (input.currentPortfolio / fireNumber) * 100 : 0,
  }
}
