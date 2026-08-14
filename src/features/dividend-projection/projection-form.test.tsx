import { afterEach, describe, expect, test } from 'bun:test'
import { MemoryRouter, useLocation } from 'react-router'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useProjectionState } from './model/use-projection-state'
import { ProjectionForm } from './ui/projection-form'
import { TooltipProvider } from '@/shared/ui/tooltip'
import { dictionaries } from '@/shared/i18n'

afterEach(cleanup)

const th = dictionaries.th.dividend.fields

function Harness() {
  const { form, update } = useProjectionState()
  const location = useLocation()
  return (
    <TooltipProvider>
      <ProjectionForm form={form} onChange={update} />
      <output data-testid="state">{JSON.stringify(form)}</output>
      <output data-testid="search">{location.search}</output>
    </TooltipProvider>
  )
}

function renderForm(initialSearch = '') {
  return render(
    <MemoryRouter initialEntries={[`/dividend${initialSearch}`]}>
      <Harness />
    </MemoryRouter>,
  )
}

function state() {
  return JSON.parse(screen.getByTestId('state').textContent ?? '{}')
}

function search() {
  return new URLSearchParams(screen.getByTestId('search').textContent ?? '')
}

describe('dividend projection form state', () => {
  test('starts from the documented Thai defaults', () => {
    renderForm()
    expect(state()).toMatchObject({ taxRatePct: 10, taxable: true, yieldPct: 5, years: 20 })
  })

  test('reads a shared link back exactly', () => {
    renderForm('?p=2000000&y=6.5&tr=15&tx=1&g=4&f=4&c=60000&dr=0&n=25')
    expect(state()).toMatchObject({
      principal: 2_000_000,
      yieldPct: 6.5,
      taxRatePct: 15,
      taxable: true,
      growthPct: 4,
      frequency: 4,
      contribution: 60_000,
      drip: false,
      years: 25,
    })
  })

  /*
   * The regression that started this: the rate and the taxable flag used to be
   * written in two separate calls, and the second discarded the first, so the
   * United States preset silently snapped back to Thailand.
   */
  test('the United States preset really does select 15 percent', () => {
    renderForm()
    fireEvent.click(screen.getByRole('radio', { name: th.taxRate.presets.us }))

    expect(state().taxRatePct).toBe(15)
    expect(state().taxable).toBe(true)
    expect(search().get('tr')).toBe('15')
    expect(search().get('tx')).toBe('1')
    expect(screen.getByRole('radio', { name: th.taxRate.presets.us }).getAttribute('aria-checked')).toBe('true')
  })

  test('every tax preset writes both the rate and the flag', () => {
    renderForm()
    for (const [label, rate, taxable] of [
      [th.taxRate.presets.us, 15, true],
      [th.taxRate.presets.none, 0, false],
      [th.taxRate.presets.th, 10, true],
    ] as const) {
      fireEvent.click(screen.getByRole('radio', { name: label }))
      expect(state().taxRatePct).toBe(rate)
      expect(state().taxable).toBe(taxable)
      expect(search().get('tr')).toBe(String(rate))
      expect(search().get('tx')).toBe(taxable ? '1' : '0')
    }
  })

  test('switching a preset does not disturb the other fields', () => {
    renderForm('?p=3000000&n=7&dr=0')
    fireEvent.click(screen.getByRole('radio', { name: th.taxRate.presets.us }))
    expect(state()).toMatchObject({ principal: 3_000_000, years: 7, drip: false, taxRatePct: 15 })
  })

  test('typing a rate by hand switches tax on, and zero switches it off', () => {
    renderForm()
    const rate = screen.getByLabelText(th.taxRate.label, { selector: 'input' }) as HTMLInputElement

    fireEvent.focus(rate)
    fireEvent.change(rate, { target: { value: '12.5' } })
    expect(state()).toMatchObject({ taxRatePct: 12.5, taxable: true })

    fireEvent.change(rate, { target: { value: '0' } })
    expect(state()).toMatchObject({ taxRatePct: 0, taxable: false })
  })

  test('the DRIP toggle round trips', () => {
    renderForm()
    fireEvent.click(screen.getByRole('radio', { name: dictionaries.th.common.no }))
    expect(state().drip).toBe(false)
    fireEvent.click(screen.getByRole('radio', { name: dictionaries.th.common.yes }))
    expect(state().drip).toBe(true)
  })

  test('out of range values in a link are clamped, not trusted', () => {
    renderForm('?y=900&g=-40&n=500&tr=999&p=-1')
    expect(state()).toMatchObject({
      yieldPct: 30,
      growthPct: 0,
      years: 60,
      taxRatePct: 50,
      principal: 0,
    })
  })

  test('junk in a link falls back to the defaults', () => {
    renderForm('?y=abc&n=&f=7')
    expect(state()).toMatchObject({ yieldPct: 5, years: 20, frequency: 2 })
  })
})
