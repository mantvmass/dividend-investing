import { useMemo } from 'react'
import { Area, AreaChart as RechartsAreaChart, CartesianGrid, ReferenceLine, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from './chart'
import { cn } from '@/shared/lib/utils'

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

/** The key the pivoted rows use for the x value. */
const CATEGORY_KEY = 'category'

/**
 * Reads the x value back out of a tooltip payload.
 *
 * `ChartTooltipContent` only forwards the axis value to `labelFormatter` when
 * that value is a string. Ours are numbers (the year), so it forwards the
 * series label instead, and anything that treats the first argument as the
 * category ends up rendering NaN. The payload still carries the real row.
 */
export function chartCategory(payload: unknown): number | null {
  const first = Array.isArray(payload) ? payload[0] : undefined
  const row = (first as { payload?: Record<string, unknown> } | undefined)?.payload
  const value = Number(row?.[CATEGORY_KEY])
  return Number.isFinite(value) ? value : null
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

/**
 * Recharts area chart on the shadcn chart primitives. Takes the series as
 * parallel arrays and pivots them into the row shape Recharts expects, so
 * callers keep passing plain arrays of numbers.
 */
export function AreaChart({
  categories,
  series,
  formatValue,
  formatTooltip = formatValue,
  formatCategory,
  reference,
  height = 280,
  className,
}: AreaChartProps) {
  const data = useMemo(
    () =>
      categories.map((category, index) => {
        const row: Record<string, number> = { [CATEGORY_KEY]: category }
        for (const item of series) row[item.key] = item.values[index] ?? 0
        return row
      }),
    [categories, series],
  )

  const config = useMemo(
    () =>
      Object.fromEntries(
        series.map((item) => [item.key, { label: item.label, color: item.color }]),
      ) satisfies ChartConfig,
    [series],
  )

  // aspect-auto overrides the container's default aspect-video, so the explicit
  // height wins instead of fighting the ratio.
  return (
    <ChartContainer
      config={config}
      className={cn('aspect-auto w-full', className)}
      style={{ height }}
    >
      <RechartsAreaChart data={data} margin={{ left: 4, right: 8, top: 8 }}>
        <defs>
          {series.map((item) => (
            <linearGradient key={item.key} id={`fill-${item.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={item.color} stopOpacity={0.28} />
              <stop offset="95%" stopColor={item.color} stopOpacity={0.02} />
            </linearGradient>
          ))}
        </defs>

        <CartesianGrid vertical={false} strokeDasharray="3 3" />

        <XAxis
          dataKey={CATEGORY_KEY}
          tickLine={false}
          axisLine={false}
          tickMargin={10}
          minTickGap={24}
          tickFormatter={(value: unknown) => {
            const category = Number(value)
            if (!Number.isFinite(category)) return ''
            return formatCategory ? formatCategory(category) : String(category)
          }}
        />

        <YAxis
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          width={64}
          tickFormatter={(value: unknown) => {
            const tick = Number(value)
            return Number.isFinite(tick) ? formatValue(tick) : ''
          }}
        />

        {reference ? (
          <ReferenceLine
            y={reference.value}
            stroke="var(--muted-foreground)"
            strokeDasharray="4 4"
            label={{
              value: reference.label,
              position: 'insideTopRight',
              fill: 'var(--muted-foreground)',
              fontSize: 11,
            }}
          />
        ) : null}

        <ChartTooltip
          cursor={{ stroke: 'var(--muted-foreground)', strokeWidth: 1, strokeDasharray: '3 3' }}
          content={
            <ChartTooltipContent
              labelFormatter={(_label, payload) => {
                const category = chartCategory(payload)
                if (category === null) return ''
                return formatCategory ? formatCategory(category) : String(category)
              }}
              formatter={(value, name) => {
                const item = series.find((entry) => entry.key === name)
                const amount = Number(value)
                return (
                  <div className="flex w-full items-center justify-between gap-6">
                    <span className="text-muted-foreground flex items-center gap-1.5">
                      <span
                        aria-hidden
                        className="size-2 shrink-0 rounded-[2px]"
                        style={{ backgroundColor: item?.color }}
                      />
                      {item?.label ?? String(name)}
                    </span>
                    <span className="text-foreground font-medium tabular-nums">
                      {Number.isFinite(amount) ? formatTooltip(amount) : '—'}
                    </span>
                  </div>
                )
              }}
            />
          }
        />

        {series.map((item) => (
          <Area
            key={item.key}
            dataKey={item.key}
            /*
             * `ChartTooltipContent` only calls the custom formatter when the
             * payload item has a `name`. Recharts leaves it undefined unless it
             * is set here, so without this the tooltip silently falls back to
             * raw `toLocaleString` numbers with no currency and no label.
             */
            name={item.key}
            type="monotone"
            stroke={item.color}
            strokeWidth={2}
            strokeDasharray={item.dashed ? '5 4' : undefined}
            fill={item.area ? `url(#fill-${item.key})` : 'transparent'}
            fillOpacity={item.area ? 1 : 0}
            dot={false}
            activeDot={{ r: 3, strokeWidth: 2 }}
            isAnimationActive={false}
          />
        ))}
      </RechartsAreaChart>
    </ChartContainer>
  )
}
