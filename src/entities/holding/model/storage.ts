import type { Holding, PayFrequency } from './types'

export const HOLDINGS_STORAGE_KEY = 'ledger.holdings.v1'

const FREQUENCIES: PayFrequency[] = [1, 2, 4, 12]

function toNumber(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number.parseFloat(String(value))
  return Number.isFinite(parsed) ? parsed : 0
}

function toMonth(value: unknown): number {
  const month = Math.round(toNumber(value))
  return ((month % 12) + 12) % 12
}

/**
 * Turns whatever is sitting in storage into holdings we can do arithmetic on.
 *
 * The only writer is this app, but a store can still be stale, hand edited, or
 * half written after a crash. One bad row must not put NaN through every total
 * on the page, so every field is coerced and every position without a ticker is
 * dropped.
 */
export function parseHoldings(raw: unknown): Holding[] {
  if (!Array.isArray(raw)) return []

  const seen = new Set<string>()

  return raw
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
    .map((item, index): Holding => {
      const candidate = typeof item.id === 'string' && item.id ? item.id : `recovered-${index}`
      const id = seen.has(candidate) ? `${candidate}-${index}` : candidate
      seen.add(id)

      return {
        id,
        symbol: typeof item.symbol === 'string' ? item.symbol.trim() : '',
        name: typeof item.name === 'string' ? item.name : '',
        shares: Math.max(0, toNumber(item.shares)),
        costPerShare: Math.max(0, toNumber(item.costPerShare)),
        price: Math.max(0, toNumber(item.price)),
        dividendPerShare: Math.max(0, toNumber(item.dividendPerShare)),
        frequency: FREQUENCIES.includes(item.frequency as PayFrequency)
          ? (item.frequency as PayFrequency)
          : 1,
        firstPayMonth: toMonth(item.firstPayMonth),
      }
    })
    .filter((holding) => holding.symbol.length > 0)
}

export function readHoldings(): Holding[] {
  try {
    const raw = localStorage.getItem(HOLDINGS_STORAGE_KEY)
    return raw ? parseHoldings(JSON.parse(raw)) : []
  } catch {
    // A corrupt or unreadable store should never take the page down with it.
    return []
  }
}

export function writeHoldings(holdings: Holding[]) {
  try {
    localStorage.setItem(HOLDINGS_STORAGE_KEY, JSON.stringify(holdings))
  } catch {
    // Private mode or a full quota: the session still works, it just will not persist.
  }
}

export function newHoldingId() {
  return `h${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
}
