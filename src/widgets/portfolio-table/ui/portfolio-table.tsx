import { LuPencil, LuTrash2 } from 'react-icons/lu'
import { metricsFor, type Holding } from '@/entities/holding'
import { useDict } from '@/shared/i18n'
import { useFormat } from '@/shared/lib/use-format'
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
        <Th numeric>{d.portfolio.table.annualDividend}</Th>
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
              <Td numeric>{format.money(metrics.annualDividend)}</Td>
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
                    onClick={() => {
                      if (window.confirm(`${d.portfolio.deleteConfirm}: ${holding.symbol}`)) {
                        onRemove(holding.id)
                      }
                    }}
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
