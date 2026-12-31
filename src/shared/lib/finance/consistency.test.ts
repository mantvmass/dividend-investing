/**
 * Cross checks between the numbers different pages show for the same plan.
 * Each calculator is right on its own; these tests are about them agreeing.
 */
import { describe, expect, test } from 'bun:test'
import {
  capitalForIncome,
  compoundSchedule,
  contributionForTarget,
  projectDividends,
  yearsToTarget,
} from './index'
import { planFire } from './fire'

const MONTH = 1 / 12

describe('the DCA planner agrees with itself', () => {
  const goal = {
    targetMonthly: 30_000,
    netYieldPct: 4.5,
    current: 500_000,
    returnPct: 8,
    horizon: 15,
  }
  const capital = capitalForIncome(goal.targetMonthly * 12, goal.netYieldPct)!

  test('the required capital really does throw off the target income', () => {
    expect((capital * goal.netYieldPct) / 100 / 12).toBeCloseTo(goal.targetMonthly, 6)
  })

  test('saving the amount it asks for reaches the goal in the horizon it was given', () => {
    const monthly = contributionForTarget({
      target: capital,
      principal: goal.current,
      annualReturnPct: goal.returnPct,
      years: goal.horizon,
      periodsPerYear: 12,
    })
    const years = yearsToTarget({
      target: capital,
      principal: goal.current,
      contribution: monthly,
      annualReturnPct: goal.returnPct,
      periodsPerYear: 12,
    })
    expect(years).not.toBeNull()
    expect(Math.abs(years! - goal.horizon)).toBeLessThanOrEqual(MONTH)
  })

  test('the date asked for comes back, never a month late', () => {
    for (const inflationPct of [0, 2.5, 6]) {
      for (const annualReturnPct of [0, 3, 8, 12]) {
        for (let years = 1; years <= 50; years++) {
          const plan = {
            target: capital,
            principal: goal.current,
            annualReturnPct,
            periodsPerYear: 12,
            inflationPct,
          }
          const contribution = contributionForTarget({ ...plan, years })
          if (contribution === 0) continue
          const reached = yearsToTarget({ ...plan, contribution })!
          expect(reached).toBeLessThanOrEqual(years)
          // Below inflation, buying power can peak earlier and then shrink back.
          if (annualReturnPct >= inflationPct) expect(reached).toBe(years)
        }
      }
    }
  })

  test('a goal in today\'s money keeps its buying power', () => {
    const plan = {
      principal: goal.current,
      annualReturnPct: goal.returnPct,
      years: goal.horizon,
      periodsPerYear: 12,
      inflationPct: 2.5,
    }
    const contribution = contributionForTarget({ ...plan, target: capital })
    const last = compoundSchedule({ ...plan, contribution })
    expect(last.finalRealBalance).toBeCloseTo(capital, 4)
    expect(last.finalBalance).toBeCloseTo(capital * Math.pow(1.025, goal.horizon), 4)
  })

  test('the 100 percent milestone is the same date as the headline answer', () => {
    const monthly = 15_000
    const args = {
      principal: goal.current,
      contribution: monthly,
      annualReturnPct: goal.returnPct,
      periodsPerYear: 12,
    }
    const headline = yearsToTarget({ ...args, target: capital })
    const milestone = yearsToTarget({ ...args, target: capital * 1 })
    expect(milestone).toBe(headline)
  })

  test('milestones arrive in order', () => {
    const args = {
      principal: goal.current,
      contribution: 15_000,
      annualReturnPct: goal.returnPct,
      periodsPerYear: 12,
    }
    const years = [0.25, 0.5, 0.75, 1].map(
      (share) => yearsToTarget({ ...args, target: capital * share }) ?? Number.POSITIVE_INFINITY,
    )
    for (let index = 1; index < years.length; index++) {
      expect(years[index]).toBeGreaterThanOrEqual(years[index - 1])
    }
  })

  test('the chart the page draws passes through the target at the reported year', () => {
    const monthly = 15_000
    const years = yearsToTarget({
      target: capital,
      principal: goal.current,
      contribution: monthly,
      annualReturnPct: goal.returnPct,
      periodsPerYear: 12,
    })!
    const schedule = compoundSchedule({
      principal: goal.current,
      contribution: monthly,
      annualReturnPct: goal.returnPct,
      years: Math.ceil(years) + 1,
      periodsPerYear: 12,
    })
    const crossing = schedule.rows.find((row) => row.balance >= capital)
    expect(crossing).toBeDefined()
    expect(crossing!.year).toBe(Math.ceil(years))
  })
})

describe('the FIRE planner agrees with its own chart', () => {
  const input = {
    annualExpense: 480_000,
    withdrawalRatePct: 4,
    currentPortfolio: 1_500_000,
    monthlyContribution: 25_000,
    annualReturnPct: 8,
    inflationPct: 2.5,
  }

  test('the chart crosses the target line in the year the summary reports', () => {
    const result = planFire(input)
    const schedule = compoundSchedule({
      principal: input.currentPortfolio,
      contribution: input.monthlyContribution,
      annualReturnPct: input.annualReturnPct,
      years: Math.ceil(result.yearsToFire!) + 1,
      periodsPerYear: 12,
      inflationPct: input.inflationPct,
    })
    const crossing = schedule.rows.find((row) => row.realBalance >= result.fireNumber!)
    expect(crossing!.year).toBe(Math.ceil(result.yearsToFire!))
  })

  test('withdrawing the safe rate from the target covers the spending exactly', () => {
    const result = planFire(input)
    expect((result.fireNumber! * input.withdrawalRatePct) / 100).toBeCloseTo(input.annualExpense, 6)
  })

  test('more saving never pushes the date further out', () => {
    const slow = planFire({ ...input, monthlyContribution: 10_000 }).yearsToFire!
    const fast = planFire({ ...input, monthlyContribution: 50_000 }).yearsToFire!
    expect(fast).toBeLessThan(slow)
  })
})

describe('the projection behaves monotonically', () => {
  const base = {
    principal: 1_000_000,
    annualYieldPct: 5,
    taxable: true,
    taxRatePct: 10,
    growthPct: 3,
    frequency: 2 as const,
    annualContribution: 120_000,
    drip: true,
    years: 20,
  }

  test('reinvesting always beats taking the cash', () => {
    const on = projectDividends(base).summary.endingBalance
    const off = projectDividends({ ...base, drip: false }).summary.endingBalance
    expect(on).toBeGreaterThan(off)
  })

  test('paying more often is never worse when reinvesting', () => {
    const balances = ([1, 2, 4, 12] as const).map(
      (frequency) => projectDividends({ ...base, frequency }).summary.endingBalance,
    )
    for (let index = 1; index < balances.length; index++) {
      expect(balances[index]).toBeGreaterThan(balances[index - 1])
    }
  })

  test('frequency is irrelevant when dividends are taken as cash', () => {
    const balances = ([1, 2, 4, 12] as const).map(
      (frequency) =>
        projectDividends({ ...base, drip: false, frequency }).summary.endingBalance,
    )
    expect(new Set(balances.map((value) => value.toFixed(6))).size).toBe(1)
  })

  test('more tax is never more money', () => {
    const low = projectDividends({ ...base, taxRatePct: 10 }).summary
    const high = projectDividends({ ...base, taxRatePct: 20 }).summary
    expect(high.endingBalance).toBeLessThan(low.endingBalance)
    expect(high.totalDividends).toBeLessThan(low.totalDividends)
  })

  test('every extra year adds balance and dividends', () => {
    for (const years of [5, 10, 20, 40]) {
      const shorter = projectDividends({ ...base, years }).summary
      const longer = projectDividends({ ...base, years: years + 1 }).summary
      expect(longer.endingBalance).toBeGreaterThan(shorter.endingBalance)
      expect(longer.totalDividends).toBeGreaterThan(shorter.totalDividends)
    }
  })

  test('the closing balance of one year is the opening balance of the next', () => {
    const { rows } = projectDividends(base)
    for (let index = 1; index < rows.length; index++) {
      expect(rows[index].principal).toBeCloseTo(rows[index - 1].newBalance, 6)
    }
  })

  test('cumulative dividends are the running sum of the yearly ones', () => {
    const { rows, summary } = projectDividends(base)
    let running = 0
    for (const row of rows) {
      running += row.netDividend
      expect(row.cumulativeDividends).toBeCloseTo(running, 6)
    }
    expect(summary.totalDividends).toBeCloseTo(running, 6)
  })

  test('with no growth and no reinvestment the gain is exactly the cash dividends', () => {
    const { summary } = projectDividends({
      ...base,
      drip: false,
      growthPct: 0,
      taxable: false,
      taxRatePct: 0,
    })
    expect(summary.totalGain).toBeCloseTo(summary.totalDividends, 6)
    expect(summary.endingBalance).toBeCloseTo(summary.totalContributions, 6)
  })
})
