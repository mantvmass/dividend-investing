import {
  CHART_FONT,
  ChartLegend,
  EChart,
  resolveColor,
  tooltipBox,
  tooltipContent,
  tooltipIndex,
  useChartTheme,
  type TooltipRow,
} from './echart'

type BarChartProps = {
  categories: string[]
  series: { label: string; color: string; values: number[] }[]
  formatValue: (value: number) => string
  formatTooltip?: (value: number) => string
  /** Replaces the default one-row-per-series tooltip body. */
  tooltipRows?: (index: number) => TooltipRow[]
  height?: number
  /** For a few short, unrelated names, where skipping one would lose its meaning. */
  showAllLabels?: boolean
}

export function BarChart({
  categories,
  series,
  formatValue,
  formatTooltip = formatValue,
  tooltipRows,
  height = 240,
  showAllLabels = false,
}: BarChartProps) {
  const theme = useChartTheme()
  const colors = series.map((item) => resolveColor(item.color))
  const at = (values: number[], index: number) =>
    Number.isFinite(values[index]) ? values[index] : 0

  const option = {
    animation: false,
    textStyle: { fontFamily: CHART_FONT },
    grid: {
      left: 4,
      right: 4,
      top: 12,
      bottom: 4,
      outerBoundsMode: 'same',
      outerBoundsContain: 'axisLabel',
    },
    tooltip: {
      ...tooltipBox,
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params: unknown) => {
        const index = tooltipIndex(params)
        if (index < 0) return ''
        const rows =
          tooltipRows?.(index) ??
          series.map((item, order) => ({
            label: item.label,
            color: colors[order],
            value: formatTooltip(at(item.values, index)),
          }))
        return tooltipContent(categories[index], rows)
      },
    },
    xAxis: {
      type: 'category',
      data: categories,
      axisLine: { lineStyle: { color: theme.grid } },
      axisTick: { show: false },
      axisLabel: {
        color: theme.text,
        fontSize: 11,
        ...(showAllLabels
          ? { interval: 0 }
          : { hideOverlap: true, width: 80, overflow: 'truncate' }),
      },
    },
    yAxis: {
      type: 'value',
      splitNumber: 3,
      axisLabel: { color: theme.text, fontSize: 11, formatter: formatValue },
      splitLine: { lineStyle: { color: theme.grid } },
    },
    series: series.map((item, order) => ({
      type: 'bar',
      name: item.label,
      data: categories.map((_, index) => {
        const value = at(item.values, index)
        // Round the end away from the baseline, whichever way the bar points.
        return { value, itemStyle: { borderRadius: value < 0 ? [0, 0, 4, 4] : [4, 4, 0, 0] } }
      }),
      barMaxWidth: 28,
      barGap: '10%',
      itemStyle: { color: colors[order] },
    })),
  }

  return (
    <div>
      {series.length > 1 ? <ChartLegend items={series} /> : null}
      <EChart
        option={option}
        height={height}
        label={series
          .map(
            (item) =>
              `${item.label}: ${categories
                .map((name, index) => `${name} ${formatTooltip(at(item.values, index))}`)
                .join(', ')}`,
          )
          .join('. ')}
      />
    </div>
  )
}
