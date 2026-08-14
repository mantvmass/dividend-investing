import { useMemo, useState } from 'react'
import { useDict } from '@/shared/i18n'
import type { ProjectionResult } from '@/shared/lib/finance'
import { useFormat } from '@/shared/lib/use-format'
import { DataTable, TableHead, Td, Th, Tr } from '@/shared/ui/data-table'
import { AreaChart } from '@/shared/ui/area-chart'
import { Panel, Section } from '@/shared/ui/section'
import { Segmented } from '@/shared/ui/segmented'
import { Stat, StatList, StatListItem, StatRow } from '@/shared/ui/stat'
import { TextButton } from '@/shared/ui/text-button'

type ProjectionReportProps = {
  result: ProjectionResult
}

type ChartKey = 'balance' | 'income' | 'yieldOnCost'

export function ProjectionReport({ result }: ProjectionReportProps) {
  const d = useDict()
  const format = useFormat()
  const [chart, setChart] = useState<ChartKey>('balance')
  const [tableOpen, setTableOpen] = useState(false)

  const { rows, summary } = result

  const data = useMemo(
    () => ({
      years: rows.map((row) => row.year),
      balance: rows.map((row) => row.newBalance),
      contributed: rows.map((row) => row.totalContributions),
      income: rows.map((row) => row.netDividend),
      yieldOnCost: rows.map((row) => row.yieldOnCostPct),
    }),
    [rows],
  )

  const yearLabel = (year: number) => `${year} ${d.common.units.yearsShort}`

  const chartProps = {
    balance: {
      formatValue: (value: number) => format.compact(value),
      formatTooltip: (value: number) => format.money(value),
      series: [
        {
          key: 'balance',
          label: d.dividend.charts.balance,
          color: 'var(--chart-1)',
          values: data.balance,
          area: true,
        },
        {
          key: 'contributed',
          label: d.dividend.charts.contributed,
          color: 'var(--chart-3)',
          values: data.contributed,
          dashed: true,
        },
      ],
    },
    income: {
      formatValue: (value: number) => format.compact(value),
      formatTooltip: (value: number) => format.money(value),
      series: [
        {
          key: 'income',
          label: d.dividend.charts.income,
          color: 'var(--chart-1)',
          values: data.income,
          area: true,
        },
      ],
    },
    yieldOnCost: {
      formatValue: (value: number) => format.percent(value, 1),
      series: [
        {
          key: 'yoc',
          label: d.dividend.charts.yieldOnCost,
          color: 'var(--chart-1)',
          values: data.yieldOnCost,
          area: true,
        },
      ],
    },
  }[chart]

  return (
    <>
      <StatRow>
        <Stat
          label={d.dividend.summary.endingBalance}
          value={format.money(summary.endingBalance)}
        />
        <Stat
          label={d.dividend.summary.annualIncome}
          value={format.money(summary.annualIncome)}
          tone="positive"
          hint={`${d.dividend.summary.monthlyIncome} ${format.money(summary.monthlyIncome)}`}
        />
        <Stat
          label={d.dividend.summary.yieldOnCost}
          value={format.percent(summary.yieldOnCostPct)}
        />
      </StatRow>

      <Panel>
        <div className="mb-5 max-w-md">
          <Segmented
            size="sm"
            value={chart}
            onChange={setChart}
            options={[
              { value: 'balance', label: d.dividend.charts.balance },
              { value: 'income', label: d.dividend.charts.income },
              { value: 'yieldOnCost', label: d.dividend.charts.yieldOnCost },
            ]}
          />
        </div>
        <AreaChart
          categories={data.years}
          formatCategory={yearLabel}
          height={280}
          {...chartProps}
        />
      </Panel>

      <div className="grid gap-8 lg:grid-cols-2">
        <Section title={d.common.sections.results} className="py-0">
          <StatList>
            <StatListItem
              label={d.dividend.summary.totalDividends}
              value={format.money(summary.totalDividends)}
            />
            <StatListItem
              label={d.dividend.summary.totalContributions}
              value={format.money(summary.totalContributions)}
            />
            <StatListItem
              label={d.dividend.summary.totalGain}
              value={format.signedMoney(summary.totalGain)}
              tone={summary.totalGain >= 0 ? 'positive' : 'negative'}
            />
            <StatListItem
              label={d.dividend.summary.monthlyIncome}
              value={format.money(summary.monthlyIncome)}
            />
          </StatList>
        </Section>

        <Section title={d.common.sections.notes} className="py-0">
          <ul className="text-muted-foreground space-y-2 text-sm leading-relaxed">
            <li>{d.dividend.notes.one}</li>
            <li>{d.dividend.notes.two}</li>
            <li>{d.dividend.notes.three}</li>
          </ul>
        </Section>
      </div>

      <Section
        title={d.common.sections.details}
        className="py-0"
        actions={
          <TextButton onClick={() => setTableOpen((open) => !open)}>
            {tableOpen ? d.common.actions.hideTable : d.common.actions.showTable}
          </TextButton>
        }
      >
        {tableOpen ? (
          <DataTable>
            <TableHead>
              <Th>{d.dividend.table.year}</Th>
              <Th numeric>{d.dividend.table.principal}</Th>
              <Th numeric>{d.dividend.table.gross}</Th>
              <Th numeric>{d.dividend.table.net}</Th>
              <Th numeric>{d.dividend.table.contribution}</Th>
              <Th numeric>{d.dividend.table.newBalance}</Th>
              <Th numeric>{d.dividend.table.cumulative}</Th>
              <Th numeric>{d.dividend.table.contributions}</Th>
              <Th numeric>{d.dividend.table.yieldOnCost}</Th>
            </TableHead>
            <tbody>
              {rows.map((row) => (
                <Tr key={row.year}>
                  <Td className="font-medium tabular-nums">{row.year}</Td>
                  <Td numeric>{format.money(row.principal)}</Td>
                  <Td numeric muted>
                    {format.money(row.grossDividend)}
                  </Td>
                  <Td numeric>{format.money(row.netDividend)}</Td>
                  <Td numeric muted>
                    {format.money(row.annualContribution)}
                  </Td>
                  <Td numeric>{format.money(row.newBalance)}</Td>
                  <Td numeric muted>
                    {format.money(row.cumulativeDividends)}
                  </Td>
                  <Td numeric muted>
                    {format.money(row.totalContributions)}
                  </Td>
                  <Td numeric>{format.percent(row.yieldOnCostPct)}</Td>
                </Tr>
              ))}
            </tbody>
          </DataTable>
        ) : null}
      </Section>
    </>
  )
}
