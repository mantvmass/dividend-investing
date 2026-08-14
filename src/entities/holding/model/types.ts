/** Payments per year. Thai stocks are usually 1 or 2; funds and REITs are 4 or 12. */
export type PayFrequency = 1 | 2 | 4 | 12

export type Holding = {
  id: string
  symbol: string
  name: string
  shares: number
  costPerShare: number
  price: number
  /** Total dividend per share across a whole year. */
  dividendPerShare: number
  frequency: PayFrequency
  /** Month of the first payment of the year, 0 for January. */
  firstPayMonth: number
}

export type HoldingMetrics = {
  marketValue: number
  cost: number
  gain: number
  gainPct: number | null
  annualDividend: number
  yieldPct: number | null
  yieldOnCostPct: number | null
}

export function metricsFor(holding: Holding): HoldingMetrics {
  const marketValue = holding.shares * holding.price
  const cost = holding.shares * holding.costPerShare
  const gain = marketValue - cost
  const annualDividend = holding.shares * holding.dividendPerShare

  return {
    marketValue,
    cost,
    gain,
    gainPct: cost > 0 ? (gain / cost) * 100 : null,
    annualDividend,
    yieldPct: holding.price > 0 ? (holding.dividendPerShare / holding.price) * 100 : null,
    yieldOnCostPct:
      holding.costPerShare > 0 ? (holding.dividendPerShare / holding.costPerShare) * 100 : null,
  }
}

export type PortfolioTotals = {
  marketValue: number
  cost: number
  gain: number
  gainPct: number | null
  annualDividend: number
  monthlyAverage: number
  yieldPct: number | null
  yieldOnCostPct: number | null
  positions: number
}

export function portfolioTotals(holdings: Holding[]): PortfolioTotals {
  const totals = holdings.reduce(
    (accumulator, holding) => {
      const metrics = metricsFor(holding)
      accumulator.marketValue += metrics.marketValue
      accumulator.cost += metrics.cost
      accumulator.annualDividend += metrics.annualDividend
      return accumulator
    },
    { marketValue: 0, cost: 0, annualDividend: 0 },
  )

  const gain = totals.marketValue - totals.cost

  return {
    ...totals,
    gain,
    gainPct: totals.cost > 0 ? (gain / totals.cost) * 100 : null,
    monthlyAverage: totals.annualDividend / 12,
    yieldPct: totals.marketValue > 0 ? (totals.annualDividend / totals.marketValue) * 100 : null,
    yieldOnCostPct: totals.cost > 0 ? (totals.annualDividend / totals.cost) * 100 : null,
    positions: holdings.length,
  }
}

/**
 * Months a holding pays in, spread evenly from the first payment month.
 * The modulo is written the long way because `-1 % 12` is `-1` in JavaScript,
 * and a stored month outside 0..11 would otherwise index off the calendar.
 */
export function payoutMonths(holding: Holding): number[] {
  const gap = 12 / holding.frequency
  const first = Math.round(holding.firstPayMonth)
  return Array.from({ length: holding.frequency }, (_, index) => {
    const month = Math.round(first + index * gap)
    return ((month % 12) + 12) % 12
  })
}

export type CalendarMonth = {
  month: number
  total: number
  entries: { symbol: string; amount: number }[]
}

/** Twelve months of expected dividends, split evenly across each payout. */
export function dividendCalendar(holdings: Holding[]): CalendarMonth[] {
  const calendar: CalendarMonth[] = Array.from({ length: 12 }, (_, month) => ({
    month,
    total: 0,
    entries: [],
  }))

  for (const holding of holdings) {
    const annual = holding.shares * holding.dividendPerShare
    if (annual <= 0) continue
    const perPayment = annual / holding.frequency

    for (const month of payoutMonths(holding)) {
      calendar[month].total += perPayment
      calendar[month].entries.push({ symbol: holding.symbol, amount: perPayment })
    }
  }

  return calendar
}
