/**
 * Regression for the tooltip heading.
 *
 * `ChartTooltipContent` forwards the axis value to `labelFormatter` only when
 * that value is a string. Our x values are numbers, so it forwards the series
 * label instead, and reading it as the category rendered "NaN" as the heading
 * of every tooltip on every chart.
 */
import { describe, expect, test } from 'bun:test'
import { chartCategory } from './area-chart'

/** The shape Recharts passes to labelFormatter for one hovered point. */
function payloadFor(category: unknown, value = 1_000) {
  return [
    {
      dataKey: 'balance',
      name: 'balance',
      value,
      payload: { category, balance: value },
    },
  ]
}

describe('chartCategory', () => {
  test('reads the x value out of the payload', () => {
    expect(chartCategory(payloadFor(12))).toBe(12)
    expect(chartCategory(payloadFor(0))).toBe(0)
  })

  test('reads a numeric string too', () => {
    expect(chartCategory(payloadFor('7'))).toBe(7)
  })

  test('never returns NaN, whatever it is handed', () => {
    for (const payload of [
      undefined,
      null,
      [],
      'มูลค่าพอร์ต',
      payloadFor(undefined),
      payloadFor(null),
      payloadFor('มูลค่าพอร์ต'),
      payloadFor(Number.NaN),
      [{ name: 'balance', value: 1 }],
      [{}],
    ]) {
      const result = chartCategory(payload)
      expect(result === null || Number.isFinite(result)).toBe(true)
    }
  })

  /*
   * The exact bug: the series label arrives where the year was expected.
   * Anything that formats the first argument straight through produces
   * "NaN ปี" as the tooltip heading.
   */
  test('the series label arriving instead of the year does not become NaN', () => {
    const seriesLabel = 'มูลค่าพอร์ต'
    expect(Number.isNaN(Number(seriesLabel))).toBe(true)
    expect(chartCategory(payloadFor(20))).toBe(20)
    expect(chartCategory(seriesLabel)).toBeNull()
  })
})
