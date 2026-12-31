export const REBALANCE_STORAGE_KEY = 'ledger.rebalance.v1'

export type PlanAsset = { id: number; name: string; value: number; targetPct: number }

function toAmount(value: unknown): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0
}

/** The saved plan, or null when there is none or it cannot be read. */
export function readPlan(): PlanAsset[] | null {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(REBALANCE_STORAGE_KEY) ?? 'null')
    if (!Array.isArray(raw)) return null
    const assets = raw
      .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
      .map((item, index) => ({
        id: index + 1,
        name: typeof item.name === 'string' ? item.name : '',
        value: toAmount(item.value),
        targetPct: Math.min(100, toAmount(item.targetPct)),
      }))
    return assets.length > 0 ? assets : null
  } catch {
    return null
  }
}

export function writePlan(assets: PlanAsset[]) {
  try {
    localStorage.setItem(REBALANCE_STORAGE_KEY, JSON.stringify(assets))
  } catch {
    // Storage blocked or full: the page still works, it just will not persist.
  }
}
