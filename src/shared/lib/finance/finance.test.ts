import { describe, expect, test } from 'bun:test'
import {
  capitalForIncome,
  compoundSchedule,
  contributionForTarget,
  futureValue,
  projectDividends,
  yearsToTarget,
  type ProjectionInput,
} from './index'
import {
  chowderNumber,
  discountToFairValuePct,
  dividendYieldPct,
  futureDividendPerShare,
  gordonGrowthValue,
  payoutRatioPct,
  priceForTargetYield,
  sharesForIncome,
  yearsToDouble,
  yieldOnCostPct,
} from './valuation'
import { planFire } from './fire'
import {
  dividendCalendar,
  metricsFor,
  payoutMonths,
  portfolioTotals,
  type Holding,
} from '@/entities/holding'
import { parseNumber } from '../format'

const base: ProjectionInput = {
  principal: 1_000_000,
  annualYieldPct: 10,
  taxable: false,
  taxRatePct: 0,
  growthPct: 0,
  frequency: 1,
  annualContribution: 0,
  drip: false,
  years: 1,
}

describe('projectDividends', () => {
  test('without DRIP the dividend leaves the portfolio as cash', () => {
    const { rows, summary } = projectDividends(base)
    expect(rows[0].grossDividend).toBe(100_000)
    expect(rows[0].netDividend).toBe(100_000)
    expect(summary.endingBalance).toBe(1_000_000)
    expect(summary.totalDividends).toBe(100_000)
  })

  test('DRIP compounds within the year, so two payments beat one', () => {
    const once = projectDividends({ ...base, drip: true, frequency: 1 })
    const twice = projectDividends({ ...base, drip: true, frequency: 2 })
    expect(once.rows[0].netDividend).toBe(100_000)
    expect(twice.rows[0].netDividend).toBe(102_500)
    expect(twice.summary.endingBalance).toBe(1_102_500)
  })

  test('monthly DRIP matches the closed form', () => {
    const { rows } = projectDividends({ ...base, drip: true, frequency: 12 })
    expect(rows[0].netDividend).toBeCloseTo(1_000_000 * (Math.pow(1 + 0.1 / 12, 12) - 1), 6)
  })

  test('shares bought with a dividend share in the growth left in the year', () => {
    const { rows } = projectDividends({ ...base, drip: true, frequency: 2, growthPct: 21 })
    // 50,000 buys at 1.1 times the opening price; the last payment buys at 1.21.
    const held = 1_000_000 + 50_000 / 1.1
    const second = held * 0.05
    expect(rows[0].netDividend).toBeCloseTo(50_000 + second, 6)
    expect(rows[0].newBalance).toBeCloseTo(held * 1.21 + second, 6)
    expect(rows[0].dripValue + rows[0].priceGrowth).toBeCloseTo(rows[0].newBalance, 6)
  })

  test('withholding applies to every payment', () => {
    const { rows } = projectDividends({ ...base, taxable: true, taxRatePct: 10 })
    expect(rows[0].grossDividend).toBe(100_000)
    expect(rows[0].netDividend).toBe(90_000)
  })

  test('a rate left in the field is ignored when tax is switched off', () => {
    const { rows } = projectDividends({ ...base, taxable: false, taxRatePct: 30 })
    expect(rows[0].netDividend).toBe(100_000)
  })

  test('contributions land at year end and earn nothing that year', () => {
    const { rows } = projectDividends({ ...base, annualContribution: 500_000, years: 2 })
    expect(rows[0].netDividend).toBe(100_000)
    expect(rows[1].principal).toBe(1_500_000)
    expect(rows[1].netDividend).toBe(150_000)
  })

  test('price growth alone compounds cleanly', () => {
    const { summary } = projectDividends({ ...base, annualYieldPct: 0, growthPct: 7, years: 10 })
    expect(summary.endingBalance).toBeCloseTo(1_000_000 * Math.pow(1.07, 10), 6)
  })

  test('yield on cost uses money invested at the start of the year', () => {
    const { rows } = projectDividends({ ...base, annualContribution: 1_000_000, years: 3 })
    expect(rows[0].yieldOnCostPct).toBe(10)
    expect(rows[1].costBasis).toBe(2_000_000)
    expect(rows[2].costBasis).toBe(3_000_000)
    expect(rows[2].totalContributions).toBe(4_000_000)
  })

  test('the year count is clamped to the documented range', () => {
    expect(projectDividends({ ...base, years: 0 }).rows).toHaveLength(1)
    expect(projectDividends({ ...base, years: 999 }).rows).toHaveLength(60)
  })

  test('an empty starting portfolio does not produce NaN', () => {
    const { rows, summary } = projectDividends({
      ...base,
      principal: 0,
      annualContribution: 12_000,
      years: 3,
    })
    expect(Number.isFinite(summary.endingBalance)).toBe(true)
    expect(rows[0].yieldOnCostPct).toBe(0)
  })
})

describe('compounding', () => {
  const plan = {
    principal: 100_000,
    contribution: 10_000,
    annualReturnPct: 12,
    years: 5,
    periodsPerYear: 12,
  }

  test('the schedule matches the annuity formula', () => {
    const rate = Math.pow(1.12, 1 / 12) - 1
    const growth = Math.pow(1 + rate, 60)
    const expected = 100_000 * growth + 10_000 * ((growth - 1) / rate)
    expect(compoundSchedule(plan).finalBalance).toBeCloseTo(expected, 6)
    expect(futureValue(plan)).toBeCloseTo(compoundSchedule(plan).finalBalance, 6)
  })

  test('8 percent a year is 8 percent, however often money goes in', () => {
    for (const periodsPerYear of [1, 4, 12]) {
      const one = { principal: 100, contribution: 0, annualReturnPct: 8, years: 1, periodsPerYear }
      expect(compoundSchedule(one).finalBalance).toBeCloseTo(108, 9)
      expect(futureValue(one)).toBeCloseTo(108, 9)
    }
  })

  test('interest is whatever the contributions did not put in', () => {
    const result = compoundSchedule(plan)
    expect(result.totalContributed).toBe(100_000 + 10_000 * 60)
    expect(result.totalInterest).toBeCloseTo(result.finalBalance - result.totalContributed, 6)
  })

  test('inflation only touches the real balance', () => {
    const result = compoundSchedule({
      principal: 100_000,
      contribution: 0,
      annualReturnPct: 0,
      years: 3,
      periodsPerYear: 12,
      inflationPct: 5,
    })
    expect(result.finalBalance).toBe(100_000)
    expect(result.finalRealBalance).toBeCloseTo(100_000 / Math.pow(1.05, 3), 6)
  })

  test('contributionForTarget is the inverse of futureValue', () => {
    const contribution = contributionForTarget({
      target: 5_000_000,
      principal: 500_000,
      annualReturnPct: 8,
      years: 20,
      periodsPerYear: 12,
    })
    expect(
      futureValue({
        principal: 500_000,
        contribution,
        annualReturnPct: 8,
        years: 20,
        periodsPerYear: 12,
      }),
    ).toBeCloseTo(5_000_000, 6)
  })

  test('nothing is required when the principal already gets there', () => {
    expect(
      contributionForTarget({
        target: 100,
        principal: 1000,
        annualReturnPct: 5,
        years: 10,
        periodsPerYear: 12,
      }),
    ).toBe(0)
  })

  test('yearsToTarget reports zero, a duration, or null', () => {
    expect(
      yearsToTarget({
        target: 100,
        principal: 200,
        contribution: 0,
        annualReturnPct: 5,
        periodsPerYear: 12,
      }),
    ).toBe(0)
    expect(
      yearsToTarget({
        target: 1e9,
        principal: 1,
        contribution: 0,
        annualReturnPct: 0,
        periodsPerYear: 12,
      }),
    ).toBeNull()

    const doubling = yearsToTarget({
      target: 2_000_000,
      principal: 1_000_000,
      contribution: 0,
      annualReturnPct: 12,
      periodsPerYear: 12,
    })
    const exact = Math.log(2) / Math.log(1.12)
    expect(Math.abs((doubling ?? 0) - exact)).toBeLessThan(1 / 12)
  })

  test('capital required for an income', () => {
    expect(capitalForIncome(360_000, 4.5)).toBeCloseTo(8_000_000, 6)
    expect(capitalForIncome(1000, 0)).toBeNull()
  })
})

describe('financial independence', () => {
  const input = {
    annualExpense: 480_000,
    withdrawalRatePct: 4,
    currentPortfolio: 1_500_000,
    monthlyContribution: 25_000,
    annualReturnPct: 8,
    inflationPct: 2.5,
  }

  test('the target is spending divided by the withdrawal rate', () => {
    expect(planFire(input).fireNumber).toBe(12_000_000)
    expect(planFire(input).monthlyIncomeAtFire).toBe(40_000)
  })

  test('the real return follows Fisher, not a subtraction', () => {
    expect(planFire(input).realReturnPct).toBeCloseTo((1.08 / 1.025 - 1) * 100, 9)
  })

  test('the portfolio really does reach the target in the reported time', () => {
    const result = planFire(input)
    const reached = futureValue({
      principal: input.currentPortfolio,
      contribution: input.monthlyContribution,
      annualReturnPct: input.annualReturnPct,
      years: result.yearsToFire ?? 0,
      periodsPerYear: 12,
    })
    expect(reached).toBeGreaterThanOrEqual(result.fireNumberAtTarget! * (1 - 1e-9))
    expect(result.fireNumberAtTarget!).toBeGreaterThan(12_000_000)
  })

  test('a negative real return with no saving never gets there', () => {
    const result = planFire({
      ...input,
      currentPortfolio: 0,
      monthlyContribution: 0,
      annualReturnPct: 2,
      inflationPct: 5,
    })
    expect(result.realReturnPct).toBeLessThan(0)
    expect(result.yearsToFire).toBeNull()
  })
})

describe('single stock metrics', () => {
  test('yields and payout ratio', () => {
    expect(dividendYieldPct(9.5, 280)).toBeCloseTo((9.5 / 280) * 100, 12)
    expect(yieldOnCostPct(9.5, 210)).toBeCloseTo((9.5 / 210) * 100, 12)
    expect(payoutRatioPct(9.5, 12)).toBeCloseTo((9.5 / 12) * 100, 12)
    expect(payoutRatioPct(9.5, -1)).toBeNull()
    expect(chowderNumber(3.4, 4)).toBeCloseTo(7.4, 12)
  })

  test('Gordon Growth, and the case where it has no answer', () => {
    expect(
      gordonGrowthValue({ dividendPerShare: 9.5, requiredReturnPct: 9, growthPct: 4 }),
    ).toBeCloseTo((9.5 * 1.04) / 0.05, 6)
    expect(
      gordonGrowthValue({ dividendPerShare: 9.5, requiredReturnPct: 4, growthPct: 4 }),
    ).toBeNull()
  })

  test('the distance from fair value is measured against that value', () => {
    expect(discountToFairValuePct(280, 197.6)).toBeCloseTo(-41.7, 1)
    expect(discountToFairValuePct(100, 150)).toBeCloseTo(33.33, 2)
    expect(discountToFairValuePct(100, 0)).toBeNull()
    expect(discountToFairValuePct(0, 100)).toBeNull()
  })

  test('the target price gives back the target yield', () => {
    const price = priceForTargetYield(9.5, 5)
    expect(price).toBeCloseTo(190, 6)
    expect(dividendYieldPct(9.5, price!)).toBeCloseTo(5, 6)
  })

  test('a dividend really has doubled after yearsToDouble', () => {
    const years = yearsToDouble(4)!
    expect(futureDividendPerShare(9.5, 4, years)).toBeCloseTo(19, 6)
    expect(yearsToDouble(0)).toBeNull()
  })

  test('shares needed for an income', () => {
    expect(sharesForIncome(120_000, 9.5)).toBeCloseTo(120_000 / 9.5, 9)
    expect(sharesForIncome(120_000, 0)).toBeNull()
  })
})

describe('portfolio', () => {
  const holding: Holding = {
    id: 'a',
    symbol: 'A',
    name: '',
    shares: 1000,
    costPerShare: 90,
    price: 100,
    dividendPerShare: 5,
    frequency: 2,
    firstPayMonth: 3,
  }

  test('per position metrics', () => {
    const metrics = metricsFor(holding)
    expect(metrics.marketValue).toBe(100_000)
    expect(metrics.cost).toBe(90_000)
    expect(metrics.gain).toBe(10_000)
    expect(metrics.annualDividend).toBe(5_000)
    expect(metrics.yieldPct).toBe(5)
    expect(metrics.yieldOnCostPct).toBeCloseTo((5 / 90) * 100, 12)
  })

  test('payout months spread evenly and wrap around December', () => {
    expect(payoutMonths({ ...holding, frequency: 4, firstPayMonth: 2 })).toEqual([2, 5, 8, 11])
    expect(payoutMonths({ ...holding, frequency: 2, firstPayMonth: 9 })).toEqual([9, 3])
    expect(payoutMonths({ ...holding, frequency: 1, firstPayMonth: 4 })).toEqual([4])
    expect(payoutMonths({ ...holding, frequency: 12, firstPayMonth: 0 })).toHaveLength(12)
  })

  test('a month outside 0..11 from storage stays on the calendar', () => {
    expect(payoutMonths({ ...holding, firstPayMonth: -1 })).toEqual([11, 5])
    expect(payoutMonths({ ...holding, firstPayMonth: 15 })).toEqual([3, 9])
    expect(() => dividendCalendar([{ ...holding, firstPayMonth: -1 }])).not.toThrow()
  })

  test('the calendar sums back to the annual dividend', () => {
    const calendar = dividendCalendar([holding])
    expect(calendar.reduce((sum, month) => sum + month.total, 0)).toBeCloseTo(5_000, 6)
    expect(calendar.filter((month) => month.total > 0).map((month) => month.month)).toEqual([3, 9])
  })

  test('totals survive an empty portfolio and a zero position', () => {
    expect(portfolioTotals([]).yieldPct).toBeNull()
    const totals = portfolioTotals([
      holding,
      { ...holding, id: 'z', shares: 0, costPerShare: 0, price: 0, dividendPerShare: 0 },
    ])
    expect(totals.marketValue).toBe(100_000)
    expect(Number.isFinite(totals.yieldPct ?? 0)).toBe(true)
  })
})

describe('number input parsing', () => {
  test('reads grouped digits, symbols and Thai numerals', () => {
    expect(parseNumber('1,234,567')).toBe(1_234_567)
    expect(parseNumber('฿1,234.50')).toBe(1234.5)
    expect(parseNumber('12%')).toBe(12)
    expect(parseNumber('๑๒๓')).toBe(123)
    expect(parseNumber('-5')).toBe(-5)
  })

  test('returns NaN when there is no number in there', () => {
    for (const raw of ['', 'abc', '.', '-']) {
      expect(Number.isNaN(parseNumber(raw))).toBe(true)
    }
  })
})
