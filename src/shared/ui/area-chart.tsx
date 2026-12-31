import {
  CHART_FONT,
  ChartLegend,
  EChart,
  resolveColor,
  tooltipBox,
  tooltipContent,
  tooltipIndex,
  useChartTheme,
} from './echart'

export type ChartSeries = {
  key: string
  label: string
  /** Any CSS colour, including `var(--chart-1)`. */
  color: string
  values: number[]
  /** Fill the area under the line. */
  area?: boolean
  dashed?: boolean
}

type AreaChartProps = {
  categories: number[]
  series: ChartSeries[]
  /** Axis ticks, where space is tight. Usually a compact format. */
  formatValue: (value: number) => string
  /** Tooltip figures, where the exact number is what people came for. */
  formatTooltip?: (value: number) => string
  formatCategory?: (value: number) => string
  /** Horizontal marker, used to draw a goal line. */
  reference?: { value: number; label: string }
  height?: number
  className?: string
}

/** Lines over time, with the first one usually filled. */
export function AreaChart({
  categories,
  series,
  formatValue,
  formatTooltip = formatValue,
  formatCategory = String,
  reference,
  height = 280,
  className,
}: AreaChartProps) {
  const theme = useChartTheme()
  const colors = series.map((item) => resolveColor(item.color))
  // A gap in the line is honest; a NaN on the axis is not.
  const at = (item: ChartSeries, index: number) => {
    const value = item.values[index]
    return Number.isFinite(value) ? value : null
  }
  const last = categories.length - 1

  const option = {
    animation: false,
    textStyle: { fontFamily: CHART_FONT },
    // Labels decide how much room the axes take, so long figures never clip.
    grid: {
      left: 4,
      right: 12,
      top: 16,
      bottom: 4,
      outerBoundsMode: 'same',
      outerBoundsContain: 'axisLabel',
    },
    tooltip: {
      ...tooltipBox,
      trigger: 'axis',
      axisPointer: { type: 'line', lineStyle: { color: theme.text, type: 'dashed' } },
      formatter: (params: unknown) => {
        const index = tooltipIndex(params)
        if (index < 0 || index > last) return ''
        return tooltipContent(
          formatCategory(categories[index]),
          series.map((item, order) => {
            const value = at(item, index)
            return {
              label: item.label,
              color: colors[order],
              value: value === null ? '-' : formatTooltip(value),
            }
          }),
        )
      },
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: categories.map((category) => formatCategory(category)),
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: theme.text, fontSize: 11, margin: 12, hideOverlap: true, alignMaxLabel: 'right' },
    },
    yAxis: {
      type: 'value',
      splitNumber: 4,
      axisLabel: {
        color: theme.text,
        fontSize: 11,
        formatter: (value: number) => (Number.isFinite(value) ? formatValue(value) : ''),
      },
      splitLine: { lineStyle: { color: theme.grid } },
      // Keep a goal line on the canvas even when nothing reaches it yet.
      max: reference
        ? (extent: { max: number }) => (reference.value > extent.max ? reference.value * 1.05 : null)
        : undefined,
    },
    series: series.map((item, order) => ({
      type: 'line',
      name: item.label,
      data: categories.map((_, index) => at(item, index)),
      showSymbol: categories.length === 1,
      symbol: 'circle',
      symbolSize: 8,
      lineStyle: { color: colors[order], width: 2, type: item.dashed ? 'dashed' : 'solid' },
      itemStyle: { color: colors[order] },
      areaStyle: item.area ? { color: colors[order], opacity: 0.12 } : undefined,
      markLine:
        reference && order === 0
          ? {
              silent: true,
              symbol: 'none',
              data: [{ yAxis: reference.value }],
              lineStyle: { color: theme.text, type: 'dashed', width: 1 },
              label: {
                position: 'insideStartTop',
                color: theme.text,
                fontSize: 11,
                formatter: () => reference.label,
              },
            }
          : undefined,
    })),
  }

  const label = series
    .map((item) => {
      const value = last >= 0 ? at(item, last) : null
      return value === null
        ? item.label
        : `${item.label}: ${formatCategory(categories[last])} ${formatTooltip(value)}`
    })
    .join(', ')

  return (
    <div className={className}>
      {series.length > 1 ? <ChartLegend items={series} /> : null}
      <EChart option={option} height={height} label={label} />
    </div>
  )
}
