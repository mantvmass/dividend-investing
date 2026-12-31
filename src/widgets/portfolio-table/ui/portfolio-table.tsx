import { LuPencil, LuTrash2 } from 'react-icons/lu'
import { metricsFor, type Holding } from '@/entities/holding'
import { useDict } from '@/shared/i18n'
import { useFormat } from '@/shared/lib/use-format'
import { useMediaQuery } from '@/shared/lib/use-media-query'
import { Button } from '@/shared/ui/button'
import { DataTable, TableHead, Td, Th, Tr } from '@/shared/ui/data-table'

type PortfolioTableProps = {
  holdings: Holding[]
  totalValue: number
  onEdit: (holding: Holding) => void
  onRemove: (id: string) => void
}

export function PortfolioTable({ holdings, totalValue, onEdit, onRemove }: PortfolioTableProps) {
  const d = useDict()
  const format = useFormat()
  const narrow = useMediaQuery('(max-width: 639px)')

  const confirmRemove = (holding: Holding) => {
    if (window.confirm(`${d.portfolio.deleteConfirm}: ${holding.symbol}`)) onRemove(holding.id)
  }

  // Twelve columns do not fit a phone, so each holding becomes a card there.
  if (narrow) {
    return (
      <ul className="flex flex-col gap-3">
        {holdings.map((holding) => {
          const metrics = metricsFor(holding)
          const weight = totalValue > 0 ? (metrics.marketValue / totalValue) * 100 : 0
          const figures = [
            [d.portfolio.table.shares, format.number(holding.shares)],
            [d.portfolio.table.weight, format.percent(weight, 1)],
            [d.portfolio.table.cost, format.money(holding.costPerShare, 2)],
            [d.portfolio.table.price, format.money(holding.price, 2)],
            [d.portfolio.table.annualDividend, format.money(metrics.annualDividend)],
            [d.portfolio.table.yieldOnCost, format.percent(metrics.yieldOnCostPct)],
          ]
          return (
            <li key={holding.id} className="border-border bg-card rounded-lg border p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">{holding.symbol}</p>
                  {holding.name ? (
                    <p className="text-muted-foreground truncate text-xs">{holding.name}</p>
                  ) : null}
                </div>
                <div className="text-right tabular-nums">
                  <p className="font-semibold">{format.money(metrics.marketValue)}</p>
                  <p
                    className={
                      metrics.gain >= 0 ? 'text-positive text-xs' : 'text-negative text-xs'
                    }
                  >
                    {format.signedMoney(metrics.gain)} ({format.percent(metrics.gainPct, 1)})
                  </p>
                </div>
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
                {figures.map(([label, value]) => (
                  <div key={label} className="flex flex-wrap justify-between gap-x-2">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd
                      className={
                        label === d.portfolio.table.annualDividend
                          ? 'text-highlight font-semibold tabular-nums'
                          : 'font-medium tabular-nums'
                      }
                    >
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="border-border mt-3 flex gap-2 border-t pt-3">
                <Button
                  variant="outline"
                  className="h-10 flex-1"
                  aria-label={`${d.common.actions.edit} ${holding.symbol}`}
                  onClick={() => onEdit(holding)}
                >
                  <LuPencil aria-hidden />
                  {d.common.actions.edit}
                </Button>
                <Button
                  variant="ghost"
                  className="h-10 flex-1"
                  aria-label={`${d.common.actions.delete} ${holding.symbol}`}
                  onClick={() => confirmRemove(holding)}
                >
                  <LuTrash2 aria-hidden />
                  {d.common.actions.delete}
                </Button>
              </div>
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <DataTable>
      <TableHead>
        <Th>{d.portfolio.table.symbol}</Th>
        <Th numeric>{d.portfolio.table.shares}</Th>
        <Th numeric>{d.portfolio.table.cost}</Th>
        <Th numeric>{d.portfolio.table.price}</Th>
        <Th numeric>{d.portfolio.table.dps}</Th>
        <Th numeric>{d.portfolio.table.value}</Th>
        <Th numeric>{d.portfolio.table.gain}</Th>
        <Th numeric highlight>
          {d.portfolio.table.annualDividend}
        </Th>
        <Th numeric>{d.portfolio.table.yield}</Th>
        <Th numeric>{d.portfolio.table.yieldOnCost}</Th>
        <Th numeric>{d.portfolio.table.weight}</Th>
        <Th />
      </TableHead>
      <tbody>
        {holdings.map((holding) => {
          const metrics = metricsFor(holding)
          const weight = totalValue > 0 ? (metrics.marketValue / totalValue) * 100 : 0

          return (
            <Tr key={holding.id}>
              <Td>
                <span className="font-medium">{holding.symbol}</span>
                {holding.name ? (
                  <span className="text-muted-foreground ml-2 text-xs">{holding.name}</span>
                ) : null}
              </Td>
              <Td numeric>{format.number(holding.shares)}</Td>
              <Td numeric muted>
                {format.money(holding.costPerShare, 2)}
              </Td>
              <Td numeric>{format.money(holding.price, 2)}</Td>
              <Td numeric muted>
                {format.money(holding.dividendPerShare, 2)}
              </Td>
              <Td numeric>{format.money(metrics.marketValue)}</Td>
              <Td numeric className={metrics.gain >= 0 ? 'text-positive' : 'text-negative'}>
                {format.signedMoney(metrics.gain)}
              </Td>
              <Td numeric highlight>
                {format.money(metrics.annualDividend)}
              </Td>
              <Td numeric muted>
                {format.percent(metrics.yieldPct)}
              </Td>
              <Td numeric>{format.percent(metrics.yieldOnCostPct)}</Td>
              <Td numeric muted>
                {format.percent(weight, 1)}
              </Td>
              <Td>
                <span className="flex items-center justify-end gap-0.5">
                  <button
                    type="button"
                    onClick={() => onEdit(holding)}
                    aria-label={`${d.common.actions.edit} ${holding.symbol}`}
                    className="text-muted-foreground hover:text-foreground hover:bg-muted cursor-pointer rounded-md p-1.5 transition-colors"
                  >
                    <LuPencil className="size-3.5" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => confirmRemove(holding)}
                    aria-label={`${d.common.actions.delete} ${holding.symbol}`}
                    className="text-muted-foreground hover:text-negative hover:bg-muted cursor-pointer rounded-md p-1.5 transition-colors"
                  >
                    <LuTrash2 className="size-3.5" aria-hidden />
                  </button>
                </span>
              </Td>
            </Tr>
          )
        })}
      </tbody>
    </DataTable>
  )
}
