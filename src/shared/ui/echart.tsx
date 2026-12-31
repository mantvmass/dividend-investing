import { useEffect, useRef, useSyncExternalStore } from 'react'
import { BarChart, LineChart, PieChart } from 'echarts/charts'
import { GridComponent, MarkLineComponent, TooltipComponent } from 'echarts/components'
import { init, use as registerParts, type EChartsCoreOption, type EChartsType } from 'echarts/core'
import { SVGRenderer } from 'echarts/renderers'
import { cn } from '@/shared/lib/utils'

// Only the parts in use, so the chart chunk stays small.
registerParts([
  BarChart,
  LineChart,
  PieChart,
  GridComponent,
  MarkLineComponent,
  TooltipComponent,
  SVGRenderer,
])

function subscribeToTheme(notify: () => void) {
  const observer = new MutationObserver(notify)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  return () => observer.disconnect()
}

/** Re-renders a chart when the palette flips between light and dark. */
export function useChartTheme() {
  useSyncExternalStore(subscribeToTheme, () =>
    document.documentElement.classList.contains('dark'),
  )
  return {
    text: resolveColor('var(--muted-foreground)'),
    grid: resolveColor('var(--border)'),
    surface: resolveColor('var(--card)'),
  }
}

/** ECharts takes literal colours, so CSS variables are read out first. */
export function resolveColor(color: string): string {
  const name = /^var\((--[\w-]+)\)$/.exec(color)?.[1]
  if (!name) return color
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#888888'
}

export const CHART_FONT = "'Noto Sans Variable', 'Noto Sans Thai Variable', sans-serif"

/** Tooltip box in the same style as every other popover in the app. */
export const tooltipBox = {
  confine: true,
  backgroundColor: 'var(--popover)',
  borderColor: 'var(--border)',
  borderWidth: 1,
  padding: [8, 12],
  textStyle: { color: 'var(--popover-foreground)', fontFamily: CHART_FONT, fontSize: 12 },
  extraCssText: 'border-radius:8px;box-shadow:0 4px 16px rgb(0 0 0 / 0.16);',
}

export type TooltipRow = { label: string; value: string; color?: string }

/**
 * Built from nodes rather than an HTML string, because labels can be names the
 * user typed in and must never be parsed as markup.
 */
export function tooltipContent(heading: string, rows: TooltipRow[]): HTMLElement {
  const root = document.createElement('div')
  const title = document.createElement('div')
  title.textContent = heading
  title.style.cssText = 'font-weight:600;margin-bottom:4px'
  root.append(title)

  for (const row of rows) {
    const line = document.createElement('div')
    line.style.cssText = 'display:flex;align-items:center;gap:6px;line-height:1.7'
    if (row.color) {
      const swatch = document.createElement('span')
      swatch.style.cssText = 'width:8px;height:8px;border-radius:2px;flex:none'
      swatch.style.backgroundColor = row.color
      line.append(swatch)
    }
    const label = document.createElement('span')
    label.textContent = row.label
    label.style.color = 'var(--muted-foreground)'
    const value = document.createElement('span')
    value.textContent = row.value
    value.style.cssText =
      'margin-left:auto;padding-left:16px;font-weight:600;font-variant-numeric:tabular-nums'
    line.append(label, value)
    root.append(line)
  }
  return root
}

/** Which data point an axis tooltip is on, whatever ECharts hands over. */
export function tooltipIndex(params: unknown): number {
  const first = Array.isArray(params) ? params[0] : params
  const index = (first as { dataIndex?: unknown } | undefined)?.dataIndex
  return typeof index === 'number' ? index : -1
}

/** Colour key, in HTML so it wraps and scales like the rest of the page. */
export function ChartLegend({
  items,
}: {
  items: { label: string; color: string; dashed?: boolean }[]
}) {
  return (
    <ul className="text-muted-foreground mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-1.5">
          <span
            aria-hidden
            className="w-4 shrink-0 border-t-2"
            style={{ borderColor: item.color, borderStyle: item.dashed ? 'dashed' : 'solid' }}
          />
          {item.label}
        </li>
      ))}
    </ul>
  )
}

type EChartProps = {
  option: EChartsCoreOption
  height: number
  /** What a screen reader announces in place of the drawing. */
  label: string
  className?: string
}

/** Owns one ECharts instance: create, resize with the container, dispose. */
export function EChart({ option, height, label, className }: EChartProps) {
  const container = useRef<HTMLDivElement>(null)
  const chart = useRef<EChartsType | null>(null)

  useEffect(() => {
    const instance = init(container.current, undefined, { renderer: 'svg' })
    chart.current = instance
    const observer = new ResizeObserver(() => instance.resize())
    observer.observe(container.current!)
    return () => {
      observer.disconnect()
      instance.dispose()
      chart.current = null
    }
  }, [])

  useEffect(() => {
    chart.current?.setOption(option, { notMerge: true })
  }, [option])

  return (
    <div
      ref={container}
      role="img"
      aria-label={label}
      className={cn('w-full', className)}
      style={{ height }}
    />
  )
}
