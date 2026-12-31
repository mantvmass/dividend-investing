import { dividendCalendar, type Holding } from '@/entities/holding'
import { useDict } from '@/shared/i18n'
import { useFormat } from '@/shared/lib/use-format'
import { BarChart } from '@/shared/ui/bar-chart'

type DividendCalendarProps = {
  holdings: Holding[]
}

/** Twelve bars, one per month. The tooltip says who is paying. */
export function DividendCalendar({ holdings }: DividendCalendarProps) {
  const d = useDict()
  const format = useFormat()
  const months = dividendCalendar(holdings)

  return (
    <BarChart
      categories={d.common.monthsShort}
      series={[
        {
          label: d.portfolio.calendar.title,
          color: 'var(--chart-1)',
          values: months.map((month) => month.total),
        },
      ]}
      formatValue={(value) => format.compact(value)}
      formatTooltip={(value) => format.money(value)}
      tooltipRows={(index) => [
        { label: d.portfolio.calendar.monthTotal, value: format.money(months[index].total) },
        ...months[index].entries.map((entry) => ({
          label: entry.symbol,
          value: format.money(entry.amount),
        })),
      ]}
    />
  )
}
