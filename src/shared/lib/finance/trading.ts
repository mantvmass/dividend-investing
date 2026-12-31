/** Everyday sums for buying and selling a stock or a fund. */

export type Lot = { price: number; shares: number }

export type AverageCost = { shares: number; cost: number; average: number | null }

export function averageCost(lots: Lot[]): AverageCost {
  let shares = 0
  let cost = 0
  for (const lot of lots) {
    shares += lot.shares
    cost += lot.shares * lot.price
  }
  return { shares, cost, average: shares > 0 ? cost / shares : null }
}

/**
 * Shares to buy at `price` so the average cost becomes `target`.
 * Zero when it is already there, null when buying at that price can never
 * move the average that far.
 */
export function sharesForAverage(params: {
  shares: number
  average: number
  price: number
  target: number
}): number | null {
  const { shares, average, price, target } = params
  if (shares <= 0) return null
  if (target === average) return 0
  const needed = (shares * (average - target)) / (target - price)
  return Number.isFinite(needed) && needed > 0 ? needed : null
}

export type TradeInput = {
  buyPrice: number
  sellPrice: number
  shares: number
  /** Broker and exchange fees on each side, before VAT, in percent. */
  commissionPct: number
  /** Smallest commission charged per order, before VAT. */
  minCommission: number
  vatPct: number
  /** Dividends received while holding, after tax. */
  dividends: number
}

export type TradeResult = {
  buyFee: number
  sellFee: number
  /** Cash paid out, fees included. */
  invested: number
  /** Cash received from the sale, after fees. */
  proceeds: number
  netProfit: number
  returnPct: number | null
  /** Selling price at which the whole trade comes out at zero. */
  breakEvenPrice: number | null
}

export function tradeResult(input: TradeInput): TradeResult {
  const { buyPrice, sellPrice, shares, minCommission, dividends } = input
  const rate = input.commissionPct / 100
  const vat = 1 + input.vatPct / 100
  const fee = (value: number) => (value > 0 ? Math.max(value * rate, minCommission) * vat : 0)

  const buyValue = buyPrice * shares
  const sellValue = sellPrice * shares
  const buyFee = fee(buyValue)
  const sellFee = fee(sellValue)
  const invested = buyValue + buyFee
  const proceeds = sellValue - sellFee
  const netProfit = proceeds + dividends - invested

  let breakEvenPrice: number | null = null
  if (shares > 0) {
    const needed = Math.max(0, invested - dividends)
    // Try the percentage fee first, and fall back to the flat minimum.
    const byRate = rate * vat < 1 ? needed / (1 - rate * vat) : Number.POSITIVE_INFINITY
    const value =
      needed === 0 ? 0 : byRate * rate >= minCommission ? byRate : needed + minCommission * vat
    breakEvenPrice = Number.isFinite(value) ? value / shares : null
  }

  return {
    buyFee,
    sellFee,
    invested,
    proceeds,
    netProfit,
    returnPct: invested > 0 ? (netProfit / invested) * 100 : null,
    breakEvenPrice,
  }
}

export type PositionSize = {
  shares: number
  value: number
  /** Loss if the stop is hit, before fees. */
  maxLoss: number
  /** Share of capital tied up, in percent. */
  weightPct: number
  /** Potential gain over potential loss. */
  rewardRisk: number | null
  /** The answer was held back by available capital, not by the risk limit. */
  cappedByCapital: boolean
}

/** How many shares to buy so that hitting the stop costs no more than planned. */
export function positionSize(params: {
  capital: number
  riskPct: number
  entry: number
  stop: number
  target: number
  lot: number
}): PositionSize | null {
  const { capital, entry, stop, target } = params
  const perShare = entry - stop
  if (entry <= 0 || perShare <= 0) return null

  const lot = Math.max(1, params.lot)
  const byRisk = (capital * params.riskPct) / 100 / perShare
  const byCapital = capital / entry
  // The nudge keeps 999.9999999 from being floored to a whole lot less.
  const shares = Math.floor(Math.min(byRisk, byCapital) / lot + 1e-9) * lot
  const value = shares * entry

  return {
    shares,
    value,
    maxLoss: shares * perShare,
    weightPct: capital > 0 ? (value / capital) * 100 : 0,
    rewardRisk: target > entry ? (target - entry) / perShare : null,
    cappedByCapital: byCapital < byRisk,
  }
}
