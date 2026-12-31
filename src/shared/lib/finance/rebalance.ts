export type RebalanceAsset = { value: number; targetPct: number }

export type RebalanceRow = {
  currentPct: number
  /** Target scaled so that all targets add up to 100. */
  targetPct: number
  /** Positive to buy, negative to sell. */
  trade: number
  finalValue: number
  finalPct: number
}

/**
 * Trades that bring a portfolio back to its targets.
 *
 * With `buyOnly` nothing is sold: new money is shared between the holdings
 * that are below target, in proportion to how far below they are.
 */
export function rebalance(params: {
  assets: RebalanceAsset[]
  newMoney: number
  buyOnly: boolean
}): RebalanceRow[] | null {
  const { assets, newMoney, buyOnly } = params
  const current = assets.reduce((sum, asset) => sum + asset.value, 0)
  const targets = assets.reduce((sum, asset) => sum + asset.targetPct, 0)
  const total = current + newMoney
  if (targets <= 0 || total <= 0) return null

  const gaps = assets.map((asset) => (total * asset.targetPct) / targets - asset.value)
  const deficit = gaps.reduce((sum, gap) => sum + Math.max(0, gap), 0)

  return assets.map((asset, index) => {
    const trade = buyOnly
      ? deficit > 0
        ? (Math.max(0, gaps[index]) * newMoney) / deficit
        : 0
      : gaps[index]
    const finalValue = asset.value + trade
    return {
      currentPct: current > 0 ? (asset.value / current) * 100 : 0,
      targetPct: (asset.targetPct / targets) * 100,
      trade,
      finalValue,
      finalPct: (finalValue / total) * 100,
    }
  })
}
