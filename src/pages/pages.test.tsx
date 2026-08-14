/** Smoke tests: every page must render, and the headline figures must appear. */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { DcaPage } from './dca'
import { DividendPage } from './dividend'
import { FirePage } from './fire'
import { HomePage } from './home'
import { PortfolioPage } from './portfolio'
import { ValuationPage } from './valuation'
import { HOLDINGS_STORAGE_KEY, sampleHoldings } from '@/entities/holding'
import { dictionaries } from '@/shared/i18n'
import { TooltipProvider } from '@/shared/ui/tooltip'

const d = dictionaries.th

afterEach(cleanup)
beforeEach(() => localStorage.clear())

function renderPage(page: ReactNode, entry = '/') {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <TooltipProvider>{page}</TooltipProvider>
    </MemoryRouter>,
  )
}

describe('every page renders', () => {
  test('home lists all five tools', () => {
    renderPage(<HomePage />)
    for (const key of ['dividend', 'dca', 'valuation', 'fire', 'portfolio'] as const) {
      expect(screen.getByText(d.home.tools[key].title)).toBeDefined()
    }
  })

  test('dividend projection shows the headline figures', () => {
    renderPage(<DividendPage />, '/dividend')
    expect(screen.getByText(d.dividend.summary.endingBalance)).toBeDefined()
    expect(screen.getByText(d.dividend.summary.annualIncome)).toBeDefined()
    expect(screen.getByText(d.dividend.summary.yieldOnCost)).toBeDefined()
    // The default plan must produce a real number, not a dash.
    expect(screen.queryAllByText('—')).toHaveLength(0)
  })

  test('the yearly table opens and closes', () => {
    renderPage(<DividendPage />, '/dividend')
    expect(screen.queryByText(d.dividend.table.cumulative)).toBeNull()
    fireEvent.click(screen.getByText(d.common.actions.showTable))
    expect(screen.getByText(d.dividend.table.cumulative)).toBeDefined()
    fireEvent.click(screen.getByText(d.common.actions.hideTable))
    expect(screen.queryByText(d.dividend.table.cumulative)).toBeNull()
  })

  test('the chart switcher swaps series without blowing up', () => {
    renderPage(<DividendPage />, '/dividend')
    for (const label of [d.dividend.charts.income, d.dividend.charts.yieldOnCost, d.dividend.charts.balance]) {
      fireEvent.click(screen.getByRole('radio', { name: label }))
      expect(screen.getByRole('radio', { name: label }).getAttribute('aria-checked')).toBe('true')
    }
  })

  test('the DCA planner switches between its two questions', () => {
    renderPage(<DcaPage />, '/dca')
    expect(screen.getByText(d.dca.results.yearsNeeded)).toBeDefined()
    fireEvent.click(screen.getByRole('radio', { name: d.dca.tabs.howMuch }))
    expect(screen.getByText(d.dca.results.monthlyNeeded)).toBeDefined()
    expect(screen.getByText(d.dca.fields.horizon.label)).toBeDefined()
  })

  test('valuation renders every metric', () => {
    renderPage(<ValuationPage />, '/valuation')
    expect(screen.getByText(d.valuation.results.currentYield)).toBeDefined()
    expect(screen.getByText(d.valuation.results.fairValue)).toBeDefined()
    expect(screen.getByText(d.valuation.results.payoutRatio)).toBeDefined()
  })

  test('the FIRE page switches between compounding and the plan', () => {
    renderPage(<FirePage />, '/fire')
    expect(screen.getByText(d.fire.compound.results.finalBalance)).toBeDefined()
    fireEvent.click(screen.getByRole('radio', { name: d.fire.tabs.fire }))
    expect(screen.getByText(d.fire.plan.results.yearsToFire)).toBeDefined()
    expect(screen.getByText(d.fire.plan.results.fireNumber)).toBeDefined()
  })
})

describe('portfolio page', () => {
  test('starts empty and offers the sample data', () => {
    renderPage(<PortfolioPage />, '/portfolio')
    expect(screen.getByText(d.portfolio.empty.title)).toBeDefined()
  })

  test('loading the sample fills the table and the calendar', () => {
    renderPage(<PortfolioPage />, '/portfolio')
    fireEvent.click(screen.getByText(d.common.actions.loadSample))
    expect(screen.queryByText(d.portfolio.empty.title)).toBeNull()
    for (const holding of sampleHoldings) {
      expect(screen.getByText(holding.symbol)).toBeDefined()
    }
    expect(screen.getByText(d.portfolio.calendar.title)).toBeDefined()
  })

  test('reads a portfolio back out of storage on load', () => {
    localStorage.setItem(HOLDINGS_STORAGE_KEY, JSON.stringify(sampleHoldings))
    renderPage(<PortfolioPage />, '/portfolio')
    expect(screen.getByText('ADVANC')).toBeDefined()
    expect(screen.queryByText(d.portfolio.empty.title)).toBeNull()
  })

  test('a corrupt store degrades to the empty state instead of crashing', () => {
    localStorage.setItem(HOLDINGS_STORAGE_KEY, '{ not json')
    renderPage(<PortfolioPage />, '/portfolio')
    expect(screen.getByText(d.portfolio.empty.title)).toBeDefined()
  })

  test('clearing empties the portfolio', () => {
    localStorage.setItem(HOLDINGS_STORAGE_KEY, JSON.stringify(sampleHoldings))
    renderPage(<PortfolioPage />, '/portfolio')
    fireEvent.click(screen.getByText(d.common.actions.clearAll))
    expect(screen.getByText(d.portfolio.empty.title)).toBeDefined()
  })
})
