import { dividendCalendar, type Holding } from '@/entities/holding'
import { useDict } from '@/shared/i18n'
import { useFormat } from '@/shared/lib/use-format'

type DividendCalendarProps = {
  holdings: Holding[]
}

/** Twelve bars, one per month, read as a calendar rather than a chart. */
export function DividendCalendar({ holdings }: DividendCalendarProps) {
  const d = useDict()
  const format = useFormat()

  const months = dividendCalendar(holdings)
  const peak = Math.max(1, ...months.map((month) => month.total))

  return (
    <div className="grid grid-cols-6 gap-x-2 gap-y-5 sm:grid-cols-12">
      {months.map((month) => {
        const share = month.total / peak
        return (
          <div key={month.month} className="flex flex-col items-center gap-1.5">
            <span className="tabular text-muted-foreground h-4 text-[0.625rem]">
              {month.total > 0 ? format.compact(month.total) : ''}
            </span>

            <div className="bg-muted flex h-20 w-full items-end overflow-hidden rounded-sm">
              {month.total > 0 ? (
                <div
                  className="bg-chart-1 w-full rounded-sm transition-[height] duration-300"
                  style={{ height: `${Math.max(6, share * 100)}%` }}
                  title={month.entries
                    .map((entry) => `${entry.symbol} ${format.money(entry.amount)}`)
                    .join('\n')}
                />
              ) : null}
            </div>

            <span className="text-muted-foreground text-[0.6875rem]">
              {d.common.monthsShort[month.month]}
            </span>
          </div>
        )
      })}
    </div>
  )
}
