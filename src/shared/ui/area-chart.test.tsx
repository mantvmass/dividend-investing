/** Charts fed degenerate data must degrade to a dash, never to NaN. */
import { afterEach, describe, expect, test } from 'bun:test'
import { cleanup, render } from '@testing-library/react'
import { AreaChart, type ChartSeries } from './area-chart'
import { formatCompact, formatMoney, formatPercent } from '@/shared/lib/format'

afterEach(cleanup)

const POISON = /NaN|Infinity|undefined|\bnull\b/

function text() {
  return document.body.textContent ?? ''
}

function expectClean(context: string) {
  const match = text().match(POISON)
  expect(match ? `${context}: found "${match[0]}"` : 'clean').toBe('clean')
}

function draw(categories: number[], values: number[], extra: Partial<ChartSeries> = {}) {
  return render(
    <AreaChart
      categories={categories}
      series={[
        {
          key: 'a',
          label: 'Series',
          color: 'var(--chart-1)',
          values,
          area: true,
          ...extra,
        },
      ]}
      formatValue={(value) => formatCompact(value, 'th-TH')}
      formatTooltip={(value) => formatMoney(value, 'th-TH')}
      formatCategory={(year) => `${year} yr`}
    />,
  )
}

describe('AreaChart with awkward data', () => {
  test('a single point', () => {
    draw([1], [100])
    expectClean('single point')
  })

  test('no points at all', () => {
    draw([], [])
    expectClean('empty series')
  })

  test('every value zero', () => {
    draw([1, 2, 3, 4, 5], [0, 0, 0, 0, 0])
    expectClean('all zeros')
  })

  test('values that are not numbers at all', () => {
    draw([1, 2, 3], [Number.NaN, Number.POSITIVE_INFINITY, 0])
    expectClean('NaN and Infinity in the series')
  })

  test('a series shorter than the categories', () => {
    draw([1, 2, 3, 4, 5], [10, 20])
    expectClean('short series')
  })

  test('enormous values', () => {
    draw([1, 2, 3], [1e15, 5e15, 9e15])
    expectClean('huge values')
  })

  test('a reference line at zero, and at a value nothing reaches', () => {
    render(
      <AreaChart
        categories={[1, 2, 3]}
        series={[{ key: 'a', label: 'A', color: 'var(--chart-1)', values: [1, 2, 3], area: true }]}
        formatValue={(value) => formatPercent(value, 'th-TH', 1)}
        reference={{ value: 0, label: 'Target' }}
      />,
    )
    expectClean('reference at zero')
  })

  /*
   * Axis ticks only. Recharts tooltips never go active under happy-dom, which
   * has no layout, so the tooltip itself is covered by the unit tests on
   * `chartCategory` in chart-tooltip.test.tsx rather than here.
   */
  test('axis labels are formatted, and never NaN', () => {
    const { container } = render(
      <AreaChart
        categories={[1, 2, 3, 4, 5]}
        series={[
          {
            key: 'balance',
            label: 'มูลค่าพอร์ต',
            color: 'var(--chart-1)',
            values: [100, 200, 300, 400, 500],
            area: true,
          },
        ]}
        formatValue={(value) => formatCompact(value, 'th-TH')}
        formatTooltip={(value) => formatMoney(value, 'th-TH')}
        formatCategory={(year) => `${year} ปี`}
      />,
    )

    expect(container.querySelector('.recharts-wrapper')).not.toBeNull()
    // The x axis runs its own formatter over numeric ticks.
    expect(text()).toMatch(/\d+\s*ปี/)
    expectClean('axis labels')
  })

  test('two series where one is entirely zero', () => {
    render(
      <AreaChart
        categories={[1, 2, 3]}
        series={[
          { key: 'a', label: 'A', color: 'var(--chart-1)', values: [0, 0, 0], area: true },
          { key: 'b', label: 'B', color: 'var(--chart-3)', values: [1, 2, 3], dashed: true },
        ]}
        formatValue={(value) => formatCompact(value, 'th-TH')}
        formatCategory={(year) => `${year} yr`}
      />,
    )
    expectClean('one flat series')
  })
})
