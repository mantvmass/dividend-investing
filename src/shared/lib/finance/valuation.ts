/**
 * Single-stock dividend metrics. Every function returns null instead of
 * Infinity or NaN when an input makes the answer meaningless, so the UI can
 * show a dash rather than a nonsense number.
 */

/** Annual dividend per share over the current price, in percent. */
export function dividendYieldPct(dividendPerShare: number, price: number): number | null {
  if (price <= 0) return null
  return (dividendPerShare / price) * 100
}

/** Annual dividend per share over what you paid, in percent. */
export function yieldOnCostPct(dividendPerShare: number, costPerShare: number): number | null {
  if (costPerShare <= 0) return null
  return (dividendPerShare / costPerShare) * 100
}

/** Share of earnings paid out as dividends, in percent. */
export function payoutRatioPct(dividendPerShare: number, earningsPerShare: number): number | null {
  if (earningsPerShare <= 0) return null
  return (dividendPerShare / earningsPerShare) * 100
}

/** Price that would give you the yield you want. */
export function priceForTargetYield(dividendPerShare: number, targetYieldPct: number): number | null {
  if (targetYieldPct <= 0) return null
  return dividendPerShare / (targetYieldPct / 100)
}

/**
 * Gordon growth (dividend discount) fair value.
 * Undefined when the required return does not exceed the growth rate.
 */
export function gordonGrowthValue(params: {
  dividendPerShare: number
  requiredReturnPct: number
  growthPct: number
}): number | null {
  const r = params.requiredReturnPct / 100
  const g = params.growthPct / 100
  if (r <= g) return null
  return (params.dividendPerShare * (1 + g)) / (r - g)
}

/** How far the price sits below (positive) or above (negative) fair value, in percent of that value. */
export function discountToFairValuePct(price: number, fairValue: number): number | null {
  if (price <= 0 || fairValue <= 0) return null
  return ((fairValue - price) / fairValue) * 100
}

/** Chowder number: current yield plus dividend growth, a common screen. */
export function chowderNumber(currentYieldPct: number, dividendGrowthPct: number): number {
  return currentYieldPct + dividendGrowthPct
}

/** Years for a dividend to double at a constant growth rate. */
export function yearsToDouble(growthPct: number): number | null {
  if (growthPct <= 0) return null
  return Math.log(2) / Math.log(1 + growthPct / 100)
}

/** Projected dividend per share after `years` of constant growth. */
export function futureDividendPerShare(
  dividendPerShare: number,
  growthPct: number,
  years: number,
): number {
  return dividendPerShare * Math.pow(1 + growthPct / 100, years)
}

/** Shares needed to produce a given annual income. */
export function sharesForIncome(
  targetAnnualIncome: number,
  dividendPerShare: number,
): number | null {
  if (dividendPerShare <= 0) return null
  return targetAnnualIncome / dividendPerShare
}
