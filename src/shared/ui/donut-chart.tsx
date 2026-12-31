import { EChart, resolveColor, tooltipBox, tooltipContent, tooltipIndex, useChartTheme } from './echart'

/** Fixed order: neighbouring hues stay apart for colour blind readers. */
const SLICE_COLORS = [1, 2, 3, 4, 5, 6, 7].map((slot) => `var(--chart-${slot})`)

type DonutChartProps = {
  items: { label: string; value: number }[]
  formatValue: (value: number) => string
  formatShare: (percent: number) => string
  /** Name for everything past the seven largest slices. */
  otherLabel: string
}

/** Shares of a whole, with the figures listed beside it rather than on it. */
export function DonutChart({ items, formatValue, formatShare, otherLabel }: DonutChartProps) {
  const theme = useChartTheme()
  const sorted = items.filter((item) => item.value > 0).sort((a, b) => b.value - a.value)
  const total = sorted.reduce((sum, item) => sum + item.value, 0)
  const slices = sorted
    .slice(0, SLICE_COLORS.length)
    .map((item, index) => ({ ...item, color: SLICE_COLORS[index] }))
  const rest = sorted.slice(SLICE_COLORS.length).reduce((sum, item) => sum + item.value, 0)
  if (rest > 0) slices.push({ label: otherLabel, value: rest, color: 'var(--muted-foreground)' })
  const share = (value: number) => formatShare(total > 0 ? (value / total) * 100 : 0)

  const option = {
    animation: false,
    tooltip: {
      ...tooltipBox,
      trigger: 'item',
      formatter: (params: unknown) => {
        const slice = slices[tooltipIndex(params)]
        if (!slice) return ''
        return tooltipContent(slice.label, [
          { label: share(slice.value), value: formatValue(slice.value) },
        ])
      },
    },
    series: [
      {
        type: 'pie',
        radius: ['58%', '92%'],
        label: { show: false },
        emphasis: { scale: false },
        itemStyle: { borderColor: theme.surface, borderWidth: 2 },
        data: slices.map((slice) => ({
          name: slice.label,
          value: slice.value,
          itemStyle: { color: resolveColor(slice.color) },
        })),
      },
    ],
  }

  return (
    <div className="grid items-center gap-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
      <EChart
        option={option}
        height={176}
        label={slices.map((slice) => `${slice.label} ${share(slice.value)}`).join(', ')}
      />
      <ul className="flex min-w-0 flex-col gap-2 text-sm">
        {slices.map((slice, index) => (
          <li key={index} className="flex items-center gap-2">
            <span
              aria-hidden
              className="size-2.5 shrink-0 rounded-[3px]"
              style={{ backgroundColor: slice.color }}
            />
            <span className="min-w-0 truncate">{slice.label}</span>
            <span className="ml-auto shrink-0 font-medium tabular-nums">{share(slice.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
