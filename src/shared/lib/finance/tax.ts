import { clamp } from './projection'

/** Thai personal income tax on net income, in force since tax year 2560. */
export const TAX_BRACKETS = [
  { upTo: 150_000, ratePct: 0 },
  { upTo: 300_000, ratePct: 5 },
  { upTo: 500_000, ratePct: 10 },
  { upTo: 750_000, ratePct: 15 },
  { upTo: 1_000_000, ratePct: 20 },
  { upTo: 2_000_000, ratePct: 25 },
  { upTo: 5_000_000, ratePct: 30 },
  { upTo: Number.POSITIVE_INFINITY, ratePct: 35 },
] as const

export const DIVIDEND_WITHHOLDING_PCT = 10

export function personalIncomeTax(netIncome: number): number {
  let tax = 0
  let floor = 0
  for (const { upTo, ratePct } of TAX_BRACKETS) {
    if (netIncome <= floor) break
    tax += ((Math.min(netIncome, upTo) - floor) * ratePct) / 100
    floor = upTo
  }
  return tax
}

export type DividendTaxResult = {
  /** Tax already paid if you stop at the 10 percent withholding. */
  withheld: number
  /** Dividend tax credit under section 47 bis. */
  credit: number
  /** Dividend plus credit: what gets added to income. */
  grossedUp: number
  /** Extra income tax caused by adding the grossed up dividend. */
  extraTax: number
  /** Tax the dividend really bears when filed. Negative is money back. */
  taxIfFiled: number
  /** Positive when filing leaves you better off than the withholding. */
  benefit: number
}

/** Compares stopping at the withholding with filing for the tax credit. */
export function dividendTaxCredit(params: {
  /** Net income after expenses and allowances, before any dividend. */
  netIncome: number
  dividend: number
  /** Corporate income tax rate the company paid, in percent. */
  corporateRatePct: number
}): DividendTaxResult {
  const corporate = clamp(params.corporateRatePct, 0, 90)
  const withheld = (params.dividend * DIVIDEND_WITHHOLDING_PCT) / 100
  const credit = (params.dividend * corporate) / (100 - corporate)
  const grossedUp = params.dividend + credit
  const extraTax =
    personalIncomeTax(params.netIncome + grossedUp) - personalIncomeTax(params.netIncome)
  const taxIfFiled = extraTax - credit
  return { withheld, credit, grossedUp, extraTax, taxIfFiled, benefit: withheld - taxIfFiled }
}

export type ThaiSaleResult = {
  gain: number
  /** Part of the gain that has to be declared. */
  taxableGain: number
  tax: number
}

/**
 * Selling Thai shares. On the exchange the gain is exempt; off the exchange it
 * is ordinary income under section 40(4)(g), taxed on whatever exceeds cost.
 */
export function thaiSaleTax(params: {
  netIncome: number
  cost: number
  proceeds: number
  onExchange: boolean
}): ThaiSaleResult {
  const gain = params.proceeds - params.cost
  const taxableGain = params.onExchange ? 0 : Math.max(0, gain)
  return {
    gain,
    taxableGain,
    tax: personalIncomeTax(params.netIncome + taxableGain) - personalIncomeTax(params.netIncome),
  }
}

/** US withholding on dividends: the treaty rate, and the rate without W-8BEN. */
export const US_TREATY_DIVIDEND_PCT = 15
export const US_DEFAULT_DIVIDEND_PCT = 30

/**
 * Foreign tax credit the way the Revenue Department's own calculator works it
 * out, per source country: the foreign tax on the income brought in, capped at
 * that income's share of the Thai tax. The share is taken of gross income,
 * before expenses and allowances.
 */
export function foreignTaxCredit(params: {
  /** All income from that country brought into Thailand this year. */
  foreignIncome: number
  /** Foreign tax on the part brought in. */
  foreignTax: number
  thaiGrossIncome: number
  /** Thai tax for the year on everything, before the credit. */
  thaiTax: number
}): { cap: number; credit: number } {
  const gross = params.thaiGrossIncome + params.foreignIncome
  const cap = gross > 0 ? (params.thaiTax * params.foreignIncome) / gross : 0
  return { cap, credit: Math.min(params.foreignTax, cap) }
}

/** Flat expenses (100,000) and the personal allowance (60,000) of a salary earner. */
export const STANDARD_DEDUCTIONS = 160_000

/**
 * Income before deductions, from net income. Without known deductions it takes
 * those of an ordinary salary earner; no net income is taken as no income.
 */
export function grossFromNet(netIncome: number, deductions: number | null): number {
  if (deductions !== null) return netIncome + Math.max(0, deductions)
  return netIncome > 0 ? netIncome + STANDARD_DEDUCTIONS : 0
}

export type UsStockTaxInput = {
  /** Thai net income for the year, before any of this. */
  netIncome: number
  /** The same income before expenses and allowances. */
  grossIncome: number
  /** Gross dividends in dollars, before US withholding. */
  dividendUsd: number
  hasW8ben: boolean
  shares: number
  buyUsd: number
  sellUsd: number
  /** Baht per dollar on the day the money is brought into Thailand. */
  remitFx: number
  /** In Thailand for 180 days or more in the year the income arose. */
  thaiResident: boolean
  /** Share of the dividends and gains brought into Thailand, in percent. */
  remittedPct: number
}

export type UsStockTaxResult = {
  dividendThb: number
  usRatePct: number
  usTaxUsd: number
  usTaxThb: number
  gainUsd: number
  gainThb: number
  /** Dividends and gains added to Thai income this year. */
  thaiIncome: number
  thaiTaxBeforeCredit: number
  /** US tax at the treaty rate on the dividends brought in. */
  creditable: number
  /** Share of the Thai tax that falls on the US income: the most the credit can be. */
  creditCap: number
  credit: number
  thaiTax: number
  totalTax: number
  /** Dividends plus gain, after both countries' tax. */
  net: number
}

/**
 * US shares held by an individual who is not a US person, spends fewer than
 * 183 days a year there and lives in Thailand.
 */
export function usStockTax(input: UsStockTaxInput): UsStockTaxResult {
  const usRatePct = input.hasW8ben ? US_TREATY_DIVIDEND_PCT : US_DEFAULT_DIVIDEND_PCT
  const dividendThb = input.dividendUsd * input.remitFx
  const usTaxUsd = (input.dividendUsd * usRatePct) / 100
  const usTaxThb = usTaxUsd * input.remitFx
  const gainUsd = input.shares * (input.sellUsd - input.buyUsd)
  const gainThb = gainUsd * input.remitFx

  const remitted = input.thaiResident ? clamp(input.remittedPct, 0, 100) / 100 : 0
  const dividendIncome = dividendThb * remitted
  const thaiIncome = dividendIncome + Math.max(0, gainThb) * remitted

  const taxWithIncome = personalIncomeTax(input.netIncome + thaiIncome)
  const thaiTaxBeforeCredit = taxWithIncome - personalIncomeTax(input.netIncome)

  // Only the treaty rate counts; anything over it is for the IRS to refund.
  const creditable = (dividendIncome * US_TREATY_DIVIDEND_PCT) / 100
  const { cap: creditCap, credit } = foreignTaxCredit({
    foreignIncome: thaiIncome,
    foreignTax: creditable,
    thaiGrossIncome: Math.max(input.grossIncome, input.netIncome),
    thaiTax: taxWithIncome,
  })

  const thaiTax = Math.max(0, thaiTaxBeforeCredit - credit)
  const totalTax = usTaxThb + thaiTax
  return {
    dividendThb,
    usRatePct,
    usTaxUsd,
    usTaxThb,
    gainUsd,
    gainThb,
    thaiIncome,
    thaiTaxBeforeCredit,
    creditable,
    creditCap,
    credit,
    thaiTax,
    totalTax,
    net: dividendThb + gainThb - totalTax,
  }
}
