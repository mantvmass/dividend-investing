import { clamp } from './projection'

export type CompoundInput = {
  principal: number
  /** Money added every period. */
  contribution: number
  /** Nominal annual return, in percent. */
  annualReturnPct: number
  years: number
  /** Compounding and contribution periods per year. */
  periodsPerYear: number
  /** Annual inflation used to show the result in today's money, in percent. */
  inflationPct?: number
}

export type CompoundRow = {
  year: number
  contributed: number
  balance: number
  /** Balance discounted back to today's money. */
  realBalance: number
  interest: number
}

export type CompoundResult = {
  rows: CompoundRow[]
  finalBalance: number
  finalRealBalance: number
  totalContributed: number
  totalInterest: number
}

/** Future value of a lump sum plus a level contribution made at period end. */
export function futureValue(input: CompoundInput): number {
  const n = Math.max(0, input.years) * input.periodsPerYear
  const r = input.annualReturnPct / 100 / input.periodsPerYear
  if (r === 0) return input.principal + input.contribution * n
  const growth = Math.pow(1 + r, n)
  return input.principal * growth + input.contribution * ((growth - 1) / r)
}

export function compoundSchedule(input: CompoundInput): CompoundResult {
  const years = clamp(Math.round(input.years), 1, 80)
  const perYear = Math.max(1, Math.round(input.periodsPerYear))
  const r = input.annualReturnPct / 100 / perYear
  const inflation = (input.inflationPct ?? 0) / 100

  const rows: CompoundRow[] = []
  let balance = Math.max(0, input.principal)
  let contributed = Math.max(0, input.principal)

  for (let year = 1; year <= years; year++) {
    for (let period = 0; period < perYear; period++) {
      balance = balance * (1 + r) + input.contribution
      contributed += input.contribution
    }
    rows.push({
      year,
      contributed,
      balance,
      realBalance: balance / Math.pow(1 + inflation, year),
      interest: balance - contributed,
    })
  }

  const last = rows[rows.length - 1]
  return {
    rows,
    finalBalance: last.balance,
    finalRealBalance: last.realBalance,
    totalContributed: last.contributed,
    totalInterest: last.interest,
  }
}

/**
 * Level per-period contribution needed to reach `target`.
 * Returns 0 when the starting capital already grows past the target on its own.
 */
export function contributionForTarget(params: {
  target: number
  principal: number
  annualReturnPct: number
  years: number
  periodsPerYear: number
}): number {
  const n = Math.max(1, Math.round(params.years * params.periodsPerYear))
  const r = params.annualReturnPct / 100 / params.periodsPerYear
  const growth = r === 0 ? 1 : Math.pow(1 + r, n)
  const fromPrincipal = params.principal * growth
  const shortfall = params.target - fromPrincipal
  if (shortfall <= 0) return 0
  if (r === 0) return shortfall / n
  return (shortfall * r) / (growth - 1)
}

/**
 * How long a plan takes to reach `target`, in years.
 * Returns null when the balance never gets there (no growth, no contribution).
 */
export function yearsToTarget(params: {
  target: number
  principal: number
  contribution: number
  annualReturnPct: number
  periodsPerYear: number
}): number | null {
  const r = params.annualReturnPct / 100 / params.periodsPerYear
  const maxPeriods = 100 * params.periodsPerYear
  let balance = params.principal

  if (balance >= params.target) return 0

  for (let period = 1; period <= maxPeriods; period++) {
    balance = balance * (1 + r) + params.contribution
    if (balance >= params.target) return period / params.periodsPerYear
  }
  return null
}

/** Capital needed for a given annual income at a given net yield. */
export function capitalForIncome(annualIncome: number, netYieldPct: number): number | null {
  if (netYieldPct <= 0) return null
  return annualIncome / (netYieldPct / 100)
}
