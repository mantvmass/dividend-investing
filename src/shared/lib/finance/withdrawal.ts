import { clamp } from './projection'
import { monthlyRate } from './rates'

export const MAX_WITHDRAWAL_YEARS = 60

export type WithdrawalInput = {
  portfolio: number
  /** First year's monthly withdrawal. */
  monthlyWithdrawal: number
  annualReturnPct: number
  /** Withdrawals rise by this much once a year, in percent. */
  inflationPct: number
}

export type WithdrawalResult = {
  /** Balance at the end of each year, up to the year the money runs out. */
  balances: number[]
  /** Whole months fully paid for. Null when it outlasts the simulation. */
  monthsCovered: number | null
}

/** Money is taken out at the start of each month; the rest keeps growing. */
export function simulateWithdrawal(input: WithdrawalInput): WithdrawalResult {
  const rate = monthlyRate(input.annualReturnPct)
  let balance = input.portfolio
  let withdrawal = input.monthlyWithdrawal
  const balances: number[] = []

  for (let year = 0; year < MAX_WITHDRAWAL_YEARS; year++) {
    for (let month = 0; month < 12; month++) {
      // A hair of tolerance, so rounding does not cost the last month.
      if (balance < withdrawal * (1 - 1e-9)) {
        balances.push(0)
        return { balances, monthsCovered: year * 12 + month }
      }
      balance = Math.max(0, balance - withdrawal) * (1 + rate)
    }
    balances.push(balance)
    withdrawal *= 1 + input.inflationPct / 100
  }
  return { balances, monthsCovered: null }
}

/** Largest first-year monthly withdrawal that lasts exactly `years`. */
export function sustainableWithdrawal(params: {
  portfolio: number
  annualReturnPct: number
  inflationPct: number
  years: number
}): number {
  const rate = monthlyRate(params.annualReturnPct)
  const months = clamp(Math.round(params.years), 1, MAX_WITHDRAWAL_YEARS) * 12
  // Present value of withdrawing 1 a month, stepped up every year.
  let presentValue = 0
  for (let month = 0; month < months; month++) {
    presentValue +=
      Math.pow(1 + params.inflationPct / 100, Math.floor(month / 12)) / Math.pow(1 + rate, month)
  }
  return params.portfolio / presentValue
}
