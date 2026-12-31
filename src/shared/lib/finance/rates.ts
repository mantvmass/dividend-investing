/**
 * Rate per period that compounds to exactly `annualPct` over a year, so an
 * input of 8 percent a year really is 8 percent a year.
 */
export function periodRate(annualPct: number, periodsPerYear: number): number {
  return Math.pow(Math.max(0, 1 + annualPct / 100), 1 / periodsPerYear) - 1
}

export function monthlyRate(annualPct: number): number {
  return periodRate(annualPct, 12)
}
