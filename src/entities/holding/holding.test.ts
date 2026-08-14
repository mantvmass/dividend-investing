import { describe, expect, test } from 'bun:test'
import { dividendCalendar, parseHoldings, portfolioTotals, sampleHoldings } from './index'

describe('reading holdings out of storage', () => {
  test('anything that is not an array is thrown away', () => {
    expect(parseHoldings(null)).toEqual([])
    expect(parseHoldings('nonsense')).toEqual([])
    expect(parseHoldings({ symbol: 'PTT' })).toEqual([])
  })

  test('a row with no ticker is dropped rather than shown as blank', () => {
    expect(parseHoldings([{ symbol: '   ', shares: 10 }])).toEqual([])
    expect(parseHoldings([{ shares: 10 }])).toEqual([])
  })

  test('numeric fields survive strings, nulls and rubbish', () => {
    const [holding] = parseHoldings([
      {
        id: 'a',
        symbol: 'PTT',
        shares: '3000',
        costPerShare: null,
        price: 'abc',
        dividendPerShare: undefined,
        frequency: 99,
        firstPayMonth: -1,
      },
    ])
    expect(holding.shares).toBe(3000)
    expect(holding.costPerShare).toBe(0)
    expect(holding.price).toBe(0)
    expect(holding.dividendPerShare).toBe(0)
    expect(holding.frequency).toBe(1)
    expect(holding.firstPayMonth).toBe(11)
  })

  test('negative amounts are floored at zero, not carried through', () => {
    const [holding] = parseHoldings([
      { symbol: 'A', shares: -5, price: -100, costPerShare: -1, dividendPerShare: -2 },
    ])
    expect([holding.shares, holding.price, holding.costPerShare, holding.dividendPerShare]).toEqual([
      0, 0, 0, 0,
    ])
  })

  test('duplicate ids are made unique so rows do not collide', () => {
    const parsed = parseHoldings([
      { id: 'same', symbol: 'A' },
      { id: 'same', symbol: 'B' },
    ])
    expect(parsed).toHaveLength(2)
    expect(new Set(parsed.map((holding) => holding.id)).size).toBe(2)
  })

  test('a corrupt row cannot put NaN through the totals', () => {
    const holdings = parseHoldings([
      { id: 'good', symbol: 'A', shares: 100, costPerShare: 10, price: 12, dividendPerShare: 1, frequency: 4, firstPayMonth: 0 },
      { id: 'bad', symbol: 'B', shares: 'oops', price: {}, costPerShare: [], dividendPerShare: 'x' },
    ])
    const totals = portfolioTotals(holdings)
    for (const value of [totals.marketValue, totals.cost, totals.annualDividend, totals.gain]) {
      expect(Number.isFinite(value)).toBe(true)
    }
    expect(totals.marketValue).toBe(1200)
    expect(() => dividendCalendar(holdings)).not.toThrow()
  })

  test('the sample portfolio survives a round trip through storage', () => {
    const parsed = parseHoldings(JSON.parse(JSON.stringify(sampleHoldings)))
    expect(parsed).toEqual(sampleHoldings)
  })
})
