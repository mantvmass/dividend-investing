export type PaymentFrequency = 1 | 2 | 4 | 12

export type ProjectionInput = {
  /** Starting capital. */
  principal: number
  /** Annual dividend yield, in percent. */
  annualYieldPct: number
  /** Whether dividend tax is withheld. */
  taxable: boolean
  /** Withholding rate applied to each dividend, in percent. */
  taxRatePct: number
  /** Annual growth applied to both the share price and the dividend, in percent. */
  growthPct: number
  frequency: PaymentFrequency
  /** New money added at the end of each year. */
  annualContribution: number
  /** Reinvest dividends as they are paid. */
  drip: boolean
  years: number
}

export type ProjectionRow = {
  year: number
  /** Balance at the start of the year. */
  principal: number
  grossDividend: number
  netDividend: number
  /** Balance after dividends are reinvested, before price growth. */
  dripValue: number
  priceGrowth: number
  annualContribution: number
  /** Balance at the end of the year. */
  newBalance: number
  cumulativeDividends: number
  /** Money put in, measured at the start of the year. */
  costBasis: number
  /** Money put in, measured at the end of the year. */
  totalContributions: number
  yieldOnCostPct: number
}

export type ProjectionSummary = {
  endingBalance: number
  annualIncome: number
  monthlyIncome: number
  totalDividends: number
  totalContributions: number
  yieldOnCostPct: number
  /** Everything earned: ending balance plus dividends taken as cash, minus money put in. */
  totalGain: number
}

export type ProjectionResult = {
  rows: ProjectionRow[]
  summary: ProjectionSummary
}

export const MAX_PROJECTION_YEARS = 60

/**
 * Year-by-year dividend projection.
 *
 * Within a year, dividends are paid `frequency` times on the running balance,
 * taxed, and (with DRIP) added straight back so later payments in the same year
 * earn on top of them. The price climbs steadily through the year, so shares
 * bought with a dividend cost that day's price and grow from there. The annual contribution lands at the end of the year, so it does not earn
 * dividends until the year after.
 *
 * Yield is held constant across years: the dividend per share and the share
 * price are assumed to grow at the same rate, which is the standard simplifying
 * assumption for this kind of projection.
 */
export function projectDividends(input: ProjectionInput): ProjectionResult {
  const years = clamp(Math.round(input.years), 1, MAX_PROJECTION_YEARS)
  const yieldRate = input.annualYieldPct / 100
  const taxRate = input.taxable ? clamp(input.taxRatePct, 0, 100) / 100 : 0
  const priceRate = input.growthPct / 100
  const frequency = input.frequency
  const contribution = Math.max(0, input.annualContribution)

  const rows: ProjectionRow[] = []
  let balance = Math.max(0, input.principal)
  let cumulativeDividends = 0

  for (let year = 1; year <= years; year++) {
    const opening = balance
    const costBasis = Math.max(0, input.principal) + contribution * (year - 1)

    const periodRate = frequency > 0 ? yieldRate / frequency : 0
    // Shares held, counted in baht at the opening price.
    let held = opening
    let grossDividend = 0
    let netDividend = 0

    for (let period = 0; period < frequency; period++) {
      const gross = held * periodRate
      const net = gross * (1 - taxRate)
      grossDividend += gross
      netDividend += net
      if (input.drip) held += net / Math.pow(1 + priceRate, (period + 1) / frequency)
    }

    const closing = held * (1 + priceRate)
    const dripValue = opening + (input.drip ? netDividend : 0)
    const priceGrowth = closing - dripValue
    const newBalance = closing + contribution

    cumulativeDividends += netDividend

    rows.push({
      year,
      principal: opening,
      grossDividend,
      netDividend,
      dripValue,
      priceGrowth,
      annualContribution: contribution,
      newBalance,
      cumulativeDividends,
      costBasis,
      totalContributions: costBasis + contribution,
      yieldOnCostPct: costBasis > 0 ? (netDividend / costBasis) * 100 : 0,
    })

    balance = newBalance
  }

  const last = rows[rows.length - 1]

  return {
    rows,
    summary: {
      endingBalance: last.newBalance,
      annualIncome: last.netDividend,
      monthlyIncome: last.netDividend / 12,
      totalDividends: last.cumulativeDividends,
      totalContributions: last.totalContributions,
      yieldOnCostPct: last.yieldOnCostPct,
      // Reinvested dividends are already inside the balance.
      totalGain:
        last.newBalance - last.totalContributions + (input.drip ? 0 : last.cumulativeDividends),
    },
  }
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}
