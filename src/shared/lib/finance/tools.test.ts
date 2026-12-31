import { describe, expect, test } from 'bun:test'
import {
  averageCost,
  cagrPct,
  dividendTaxCredit,
  foreignTaxCredit,
  grossFromNet,
  fundSchedule,
  monthlyRate,
  personalIncomeTax,
  positionSize,
  rebalance,
  sharesForAverage,
  simulateWithdrawal,
  sustainableWithdrawal,
  thaiSaleTax,
  tradeResult,
  usStockTax,
} from './index'

test('twelve months of the monthly rate make exactly the yearly rate', () => {
  for (const rate of [0, 0.5, 8, 30]) {
    expect((Math.pow(1 + monthlyRate(rate), 12) - 1) * 100).toBeCloseTo(rate, 9)
  }
})

describe('average cost', () => {
  test('is weighted by shares, not a mean of prices', () => {
    const result = averageCost([
      { price: 10, shares: 1000 },
      { price: 8, shares: 1500 },
    ])
    expect(result).toEqual({ shares: 2500, cost: 22_000, average: 8.8 })
    expect(averageCost([{ price: 10, shares: 0 }]).average).toBeNull()
  })

  test('buying what it asks for lands on the target, averaging down or up', () => {
    for (const [average, price, target] of [
      [10, 8, 9],
      [10, 15, 11],
    ]) {
      const shares = sharesForAverage({ shares: 1000, average, price, target })!
      const after = averageCost([
        { price: average, shares: 1000 },
        { price, shares },
      ])
      expect(after.average).toBeCloseTo(target, 9)
    }
  })

  test('says so when the target cannot be reached', () => {
    const held = { shares: 1000, average: 10, price: 8 }
    expect(sharesForAverage({ ...held, target: 8 })).toBeNull()
    expect(sharesForAverage({ ...held, target: 7 })).toBeNull()
    expect(sharesForAverage({ ...held, target: 11 })).toBeNull()
    expect(sharesForAverage({ ...held, target: 10 })).toBe(0)
  })
})

describe('trade result', () => {
  const trade = {
    buyPrice: 32,
    sellPrice: 35,
    shares: 1000,
    commissionPct: 0.157,
    minCommission: 0,
    vatPct: 7,
    dividends: 0,
  }

  test('charges the fee and its VAT on both sides', () => {
    const result = tradeResult(trade)
    expect(result.buyFee).toBeCloseTo(32_000 * 0.00157 * 1.07, 9)
    expect(result.sellFee).toBeCloseTo(35_000 * 0.00157 * 1.07, 9)
    expect(result.netProfit).toBeCloseTo(3_000 - result.buyFee - result.sellFee, 9)
  })

  test('selling at the break-even price makes exactly nothing', () => {
    for (const change of [
      {},
      { dividends: 500 },
      { minCommission: 50 },
      { minCommission: 100, dividends: 1_000 },
      { shares: 10, minCommission: 50 },
    ]) {
      const input = { ...trade, ...change }
      const sellPrice = tradeResult(input).breakEvenPrice!
      expect(tradeResult({ ...input, sellPrice }).netProfit).toBeCloseTo(0, 6)
    }
  })

  test('nothing bought means no return and no break-even', () => {
    const result = tradeResult({ ...trade, shares: 0 })
    expect(result.netProfit).toBe(0)
    expect(result.returnPct).toBeNull()
    expect(result.breakEvenPrice).toBeNull()
  })
})

describe('position size', () => {
  const plan = { capital: 500_000, riskPct: 1, entry: 32, stop: 30, target: 38, lot: 100 }

  test('never risks more than planned, in whole lots', () => {
    const size = positionSize(plan)!
    expect(size.shares).toBe(2500)
    expect(size.maxLoss).toBe(5_000)
    expect(size.rewardRisk).toBe(3)
    expect(positionSize({ ...plan, riskPct: 1.03 })!.shares).toBe(2500)
  })

  test('cannot spend more than there is', () => {
    const size = positionSize({ ...plan, stop: 31.99 })!
    expect(size.cappedByCapital).toBe(true)
    expect(size.value).toBeLessThanOrEqual(500_000)
  })

  test('needs a stop below the entry', () => {
    expect(positionSize({ ...plan, stop: 32 })).toBeNull()
  })
})

describe('funds', () => {
  const fund = {
    principal: 100_000,
    monthly: 0,
    grossReturnPct: 8,
    feePct: 0,
    frontLoadPct: 0,
    years: 10,
  }

  test('without fees it is plain yearly compounding', () => {
    expect(fundSchedule(fund)[9]).toBeCloseTo(100_000 * 1.08 ** 10, 4)
  })

  test('the fee is taken off the assets every year, the load once', () => {
    const values = fundSchedule({ ...fund, feePct: 2, frontLoadPct: 1.5 })
    expect(values[9]).toBeCloseTo((100_000 / 1.015) * (1.08 * 0.98) ** 10, 4)
  })

  test('CAGR undoes compounding', () => {
    expect(cagrPct(100, 100 * 1.07 ** 6, 6)).toBeCloseTo(7, 9)
    expect(cagrPct(100, 0, 5)).toBe(-100)
    expect(cagrPct(0, 100, 5)).toBeNull()
  })
})

describe('withdrawals', () => {
  test('with no return and no inflation it is a division', () => {
    const result = simulateWithdrawal({
      portfolio: 1_000_000,
      monthlyWithdrawal: 10_000,
      annualReturnPct: 0,
      inflationPct: 0,
    })
    expect(result.monthsCovered).toBe(100)
  })

  test('the sustainable amount lasts exactly as long as asked', () => {
    for (const years of [1, 10, 30, 45]) {
      const shared = { portfolio: 10_000_000, annualReturnPct: 5, inflationPct: 2.5 }
      const monthlyWithdrawal = sustainableWithdrawal({ ...shared, years })
      expect(simulateWithdrawal({ ...shared, monthlyWithdrawal }).monthsCovered).toBe(years * 12)
    }
  })

  test('reports null when the money outlasts the simulation', () => {
    const result = simulateWithdrawal({
      portfolio: 10_000_000,
      monthlyWithdrawal: 10_000,
      annualReturnPct: 5,
      inflationPct: 0,
    })
    expect(result.monthsCovered).toBeNull()
    expect(result.balances).toHaveLength(60)
  })
})

describe('Thai dividend tax', () => {
  test('progressive tax at the bracket edges', () => {
    const edges: [number, number][] = [
      [150_000, 0],
      [300_000, 7_500],
      [500_000, 27_500],
      [750_000, 65_000],
      [1_000_000, 115_000],
      [2_000_000, 365_000],
      [5_000_000, 1_265_000],
      [6_000_000, 1_615_000],
    ]
    for (const [income, tax] of edges) expect(personalIncomeTax(income)).toBeCloseTo(tax, 6)
  })

  test('credit of a 20 percent payer is a quarter of the dividend', () => {
    const result = dividendTaxCredit({ netIncome: 0, dividend: 20_000, corporateRatePct: 20 })
    expect(result.credit).toBe(5_000)
    expect(result.grossedUp).toBe(25_000)
    expect(result.withheld).toBe(2_000)
    // No tax due at all, so the credit and the withholding both come back.
    expect(result.benefit).toBe(7_000)
  })

  test('filing helps low earners and hurts high ones', () => {
    const at = (netIncome: number) =>
      dividendTaxCredit({ netIncome, dividend: 50_000, corporateRatePct: 20 }).benefit
    expect(at(400_000)).toBeGreaterThan(0)
    expect(at(6_000_000)).toBeLessThan(0)
  })
})

describe('tax on selling Thai shares', () => {
  const sale = { netIncome: 400_000, cost: 300_000, proceeds: 360_000 }

  test('on the exchange the gain is exempt', () => {
    expect(thaiSaleTax({ ...sale, onExchange: true })).toEqual({
      gain: 60_000,
      taxableGain: 0,
      tax: 0,
    })
  })

  test('off the exchange it is taxed by bracket, and a loss is not', () => {
    expect(thaiSaleTax({ ...sale, onExchange: false }).tax).toBeCloseTo(6_000, 6)
    const loss = thaiSaleTax({ ...sale, proceeds: 200_000, onExchange: false })
    expect(loss.gain).toBe(-100_000)
    expect(loss.tax).toBe(0)
  })
})

describe('tax on US shares', () => {
  const base = {
    netIncome: 400_000,
    grossIncome: 560_000,
    dividendUsd: 1_000,
    hasW8ben: true,
    shares: 50,
    buyUsd: 150,
    sellUsd: 200,
    remitFx: 33,
    thaiResident: true,
    remittedPct: 100,
  }

  test('worked by hand', () => {
    const result = usStockTax(base)
    expect(result.usTaxThb).toBeCloseTo(4_950, 6)
    expect(result.gainUsd).toBe(2_500)
    expect(result.gainThb).toBeCloseTo(82_500, 6)
    expect(result.thaiIncome).toBeCloseTo(115_500, 6)
    // 100,000 at 10 percent, then 15,500 at 15 percent.
    expect(result.thaiTaxBeforeCredit).toBeCloseTo(12_325, 6)
    // The Thai tax of 29,825, times the US share of 675,500 gross.
    expect(result.creditCap).toBeCloseTo((29_825 * 115_500) / 675_500, 6)
    expect(result.credit).toBeCloseTo(4_950, 6)
    expect(result.thaiTax).toBeCloseTo(7_375, 6)
    expect(result.net).toBeCloseTo(115_500 - 4_950 - 7_375, 6)
  })

  test('income before deductions follows net income', () => {
    expect(grossFromNet(400_000, null)).toBe(560_000)
    expect(grossFromNet(200_000, null)).toBe(360_000)
    expect(grossFromNet(0, null)).toBe(0)
    expect(grossFromNet(200_000, 300_000)).toBe(500_000)
    expect(grossFromNet(200_000, -50_000)).toBe(200_000)
  })

  // Worked examples 1 and 2 (China) in the Revenue Department's guide, pages 16 to 22.
  test('the credit matches the official guide', () => {
    const one = foreignTaxCredit({
      foreignIncome: 500_000,
      foreignTax: 150_000,
      thaiGrossIncome: 1_000_000,
      thaiTax: 200_000,
    })
    expect(one.credit).toBeCloseTo(66_666.67, 2)
    const two = foreignTaxCredit({
      foreignIncome: 225_000,
      foreignTax: 22_500,
      thaiGrossIncome: 1_750_000,
      thaiTax: 318_750,
    })
    expect(two.cap).toBeCloseTo(36_313.29, 2)
    expect(two.credit).toBe(22_500)
  })

  test('without W-8BEN the US takes 30 percent, and the excess earns no credit', () => {
    const rich = { ...base, netIncome: 6_000_000 }
    expect(usStockTax({ ...rich, hasW8ben: false }).usTaxUsd).toBe(300)
    expect(usStockTax({ ...rich, hasW8ben: false }).credit).toBeCloseTo(4_950, 6)
    expect(usStockTax(rich).credit).toBeCloseTo(4_950, 6)
  })

  test('no Thai tax when nothing is brought in or the owner lives elsewhere', () => {
    expect(usStockTax({ ...base, remittedPct: 0 }).thaiTax).toBe(0)
    expect(usStockTax({ ...base, thaiResident: false }).thaiTax).toBe(0)
  })

  test('a loss is not set against the dividends', () => {
    const result = usStockTax({ ...base, sellUsd: 100 })
    expect(result.gainThb).toBeLessThan(0)
    expect(result.thaiIncome).toBeCloseTo(33_000, 6)
  })
})

describe('rebalancing', () => {
  const assets = [
    { value: 450_000, targetPct: 40 },
    { value: 250_000, targetPct: 30 },
    { value: 300_000, targetPct: 30 },
  ]

  test('trades cancel out and land on the targets', () => {
    const rows = rebalance({ assets, newMoney: 0, buyOnly: false })!
    expect(rows.reduce((sum, row) => sum + row.trade, 0)).toBeCloseTo(0, 6)
    rows.forEach((row) => expect(row.finalPct).toBeCloseTo(row.targetPct, 9))
  })

  test('buy only never sells and spends all the new money', () => {
    const rows = rebalance({ assets, newMoney: 40_000, buyOnly: true })!
    for (const row of rows) expect(row.trade).toBeGreaterThanOrEqual(0)
    expect(rows.reduce((sum, row) => sum + row.trade, 0)).toBeCloseTo(40_000, 6)
  })

  test('targets that do not add up to 100 are scaled', () => {
    const rows = rebalance({
      assets: [
        { value: 100, targetPct: 10 },
        { value: 100, targetPct: 30 },
      ],
      newMoney: 0,
      buyOnly: false,
    })!
    expect(rows.map((row) => row.targetPct)).toEqual([25, 75])
    expect(rebalance({ assets: [{ value: 0, targetPct: 0 }], newMoney: 0, buyOnly: false })).toBeNull()
  })
})
