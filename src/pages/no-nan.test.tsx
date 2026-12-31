/**
 * Adversarial sweep: drive every numeric input on every page to the values that
 * break arithmetic (empty, zero, one, enormous) and assert the screen never
 * shows NaN, Infinity, undefined or null.
 */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { DcaPage } from './dca'
import { DividendPage } from './dividend'
import { FirePage } from './fire'
import { PortfolioPage } from './portfolio'
import { ValuationPage } from './valuation'
import { AveragePage } from './average'
import { FundsPage } from './funds'
import { RebalancePage } from './rebalance'
import { TaxPage } from './tax'
import { TradePage } from './trade'
import { WithdrawPage } from './withdraw'
import { HOLDINGS_STORAGE_KEY } from '@/entities/holding'
import { dictionaries } from '@/shared/i18n'
import { TooltipProvider } from '@/shared/ui/tooltip'

const d = dictionaries.th
const POISON = /NaN|Infinity|undefined|\bnull\b/

afterEach(cleanup)
beforeEach(() => localStorage.clear())

function renderPage(page: ReactNode, entry = '/') {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <TooltipProvider>{page}</TooltipProvider>
    </MemoryRouter>,
  )
}

function screenText() {
  return document.body.textContent ?? ''
}

function expectClean(context: string) {
  const match = screenText().match(POISON)
  expect(match ? `${context}: found "${match[0]}"` : 'clean').toBe('clean')
}

/** Every text box on the page, including the ticker fields. */
function inputs() {
  return screen.getAllByRole('textbox') as HTMLInputElement[]
}

const EDGE_VALUES = ['', '0', '1', '0.0001', '999999999999', '-1']

function sweep(context: string) {
  const fields = inputs()
  for (let index = 0; index < fields.length; index++) {
    for (const value of EDGE_VALUES) {
      const field = inputs()[index]
      fireEvent.focus(field)
      fireEvent.change(field, { target: { value } })
      expectClean(`${context} field#${index}="${value}"`)
    }
    // Leave the field at zero, so later fields are exercised against a
    // portfolio that is already degenerate rather than a healthy one.
    const field = inputs()[index]
    fireEvent.focus(field)
    fireEvent.change(field, { target: { value: '0' } })
  }
  expectClean(`${context} all zero`)
}

describe('no page ever renders NaN', () => {
  test('dividend projection', () => {
    renderPage(<DividendPage />, '/dividend')
    sweep('dividend')
    fireEvent.click(screen.getByText(d.common.actions.showTable))
    expectClean('dividend table with everything at zero')
  })

  test('dividend projection, every chart, everything at zero', () => {
    renderPage(<DividendPage />, '/dividend')
    sweep('dividend')
    for (const label of [
      d.dividend.charts.income,
      d.dividend.charts.yieldOnCost,
      d.dividend.charts.balance,
    ]) {
      fireEvent.click(screen.getByRole('radio', { name: label }))
      expectClean(`dividend chart ${label}`)
    }
  })

  test('dividend projection, tax presets against a zero portfolio', () => {
    renderPage(<DividendPage />, '/dividend')
    sweep('dividend')
    for (const label of [
      d.dividend.fields.taxRate.presets.us,
      d.dividend.fields.taxRate.presets.none,
      d.dividend.fields.taxRate.presets.th,
    ]) {
      fireEvent.click(screen.getByRole('radio', { name: label }))
      expectClean(`dividend preset ${label}`)
    }
  })

  test('DCA planner, both modes', () => {
    renderPage(<DcaPage />, '/dca')
    sweep('dca how long')
    fireEvent.click(screen.getByRole('radio', { name: d.dca.tabs.howMuch }))
    expectClean('dca switched to how much')
    sweep('dca how much')
  })

  test('valuation', () => {
    renderPage(<ValuationPage />, '/valuation')
    sweep('valuation')
  })

  test('compound interest', () => {
    renderPage(<FirePage />, '/fire')
    sweep('compound')
    for (const label of [
      d.fire.compound.fields.frequency.quarterly,
      d.fire.compound.fields.frequency.yearly,
      d.fire.compound.fields.frequency.monthly,
    ]) {
      fireEvent.click(screen.getByRole('radio', { name: label }))
      expectClean(`compound frequency ${label}`)
    }
  })

  test('financial independence', () => {
    renderPage(<FirePage />, '/fire')
    fireEvent.click(screen.getByRole('radio', { name: d.fire.tabs.fire }))
    sweep('fire')
  })

  test('withdrawals', () => {
    renderPage(<WithdrawPage />)
    sweep('withdraw')
  })

  test('stock tax, Thai and US', () => {
    renderPage(<TaxPage />)
    fireEvent.click(screen.getByRole('radio', { name: d.tax.fields.venue.off }))
    sweep('tax thai')
    fireEvent.click(screen.getByRole('radio', { name: d.tax.tabs.us }))
    sweep('tax us')
  })

  test('average cost, both modes', () => {
    renderPage(<AveragePage />)
    sweep('average lots')
    fireEvent.click(screen.getByRole('radio', { name: d.average.tabs.target }))
    sweep('average target')
  })

  test('trade, both modes', () => {
    renderPage(<TradePage />)
    sweep('trade profit')
    fireEvent.click(screen.getByRole('radio', { name: d.trade.tabs.size }))
    sweep('trade size')
  })

  test('funds, both modes', () => {
    renderPage(<FundsPage />)
    sweep('funds fees')
    fireEvent.click(screen.getByRole('radio', { name: d.funds.tabs.cagr }))
    sweep('funds cagr')
  })

  test('rebalance, both modes', () => {
    renderPage(<RebalancePage />)
    sweep('rebalance both')
    fireEvent.click(screen.getByRole('radio', { name: d.rebalance.tabs.buyOnly }))
    sweep('rebalance buy only')
  })

  test('portfolio with a degenerate holding', () => {
    localStorage.setItem(
      HOLDINGS_STORAGE_KEY,
      JSON.stringify([
        {
          id: 'z',
          symbol: 'Z',
          name: '',
          shares: 0,
          costPerShare: 0,
          price: 0,
          dividendPerShare: 0,
          frequency: 4,
          firstPayMonth: 0,
        },
      ]),
    )
    renderPage(<PortfolioPage />, '/portfolio')
    expectClean('portfolio with a zero position')
  })

  test('portfolio add dialog with empty numbers', () => {
    renderPage(<PortfolioPage />, '/portfolio')
    fireEvent.click(screen.getAllByText(d.common.actions.add)[0])
    expectClean('add dialog opened')
    sweep('add dialog')
  })
})
