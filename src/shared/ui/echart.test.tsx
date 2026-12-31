import { afterEach, describe, expect, test } from 'bun:test'
import { cleanup, render, screen } from '@testing-library/react'
import { BarChart } from './bar-chart'
import { DonutChart } from './donut-chart'
import { resolveColor, tooltipContent, tooltipIndex } from './echart'

afterEach(cleanup)

describe('tooltips', () => {
  test('names typed by the user are text, never markup', () => {
    const node = tooltipContent('<b>x</b>', [
      { label: '<img src=x onerror=alert(1)>', value: '฿1' },
    ])
    expect(node.querySelector('img, b')).toBeNull()
    expect(node.textContent).toContain('<img src=x onerror=alert(1)>')
  })

  test('finds the hovered point in either shape ECharts passes', () => {
    expect(tooltipIndex([{ dataIndex: 4 }])).toBe(4)
    expect(tooltipIndex({ dataIndex: 0 })).toBe(0)
    for (const odd of [undefined, null, [], [{}], 'x']) expect(tooltipIndex(odd)).toBe(-1)
  })
})

test('a CSS variable that is not defined still gives a usable colour', () => {
  expect(resolveColor('var(--missing)')).toBe('#888888')
  expect(resolveColor('#123456')).toBe('#123456')
})

test('bar chart draws its categories and describes itself', () => {
  render(
    <BarChart
      categories={['A', 'B']}
      series={[{ label: 'S', color: '#123456', values: [1, Number.NaN] }]}
      formatValue={String}
    />,
  )
  expect(screen.getByRole('img').getAttribute('aria-label')).toBe('S: A 1, B 0')
  expect(document.querySelector('svg')).not.toBeNull()
})

test('donut folds everything past the seventh slice into one', () => {
  render(
    <DonutChart
      items={Array.from({ length: 10 }, (_, index) => ({ label: `S${index}`, value: 10 }))}
      formatValue={String}
      formatShare={(percent) => `${percent}%`}
      otherLabel="Other"
    />,
  )
  expect(screen.getAllByRole('listitem')).toHaveLength(8)
  expect(screen.getByText('Other')).toBeDefined()
  expect(screen.getByText('30%')).toBeDefined()
})
