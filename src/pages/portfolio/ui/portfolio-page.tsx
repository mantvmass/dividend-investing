import { useState } from 'react'
import { LuPlus } from 'react-icons/lu'
import { metricsFor, portfolioTotals, useHoldings, type Holding } from '@/entities/holding'
import { HoldingFormDialog } from '@/features/holding-form'
import { PortfolioBackup } from '@/features/portfolio-backup'
import { DividendCalendar } from '@/widgets/dividend-calendar'
import { PortfolioTable } from '@/widgets/portfolio-table'
import { useDict } from '@/shared/i18n'
import { useDocumentTitle } from '@/shared/lib/use-document-title'
import { useFormat } from '@/shared/lib/use-format'
import { Button } from '@/shared/ui/button'
import { DonutChart } from '@/shared/ui/donut-chart'
import { PageHeader } from '@/shared/ui/page-header'
import { Panel, Section } from '@/shared/ui/section'
import { Stat, StatList, StatListItem, StatRow } from '@/shared/ui/stat'
import { TextButton } from '@/shared/ui/text-button'

export function PortfolioPage() {
  const d = useDict()
  const format = useFormat()
  useDocumentTitle(d.portfolio.title)

  const { holdings, loaded, upsert, remove, loadSample, clear, replace } = useHoldings()
  const [editing, setEditing] = useState<Holding | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  const totals = portfolioTotals(holdings)
  const empty = loaded && holdings.length === 0

  const openNew = () => {
    setEditing(null)
    setDialogOpen(true)
  }

  const openEdit = (holding: Holding) => {
    setEditing(holding)
    setDialogOpen(true)
  }

  return (
    <>
      <PageHeader
        title={d.portfolio.title}
        description={d.portfolio.subtitle}
        actions={
          <>
            <PortfolioBackup holdings={holdings} onImport={replace} />
            {holdings.length > 0 ? (
              <TextButton onClick={clear}>{d.common.actions.clearAll}</TextButton>
            ) : null}
            <Button size="sm" onClick={openNew}>
              <LuPlus aria-hidden />
              {d.common.actions.add}
            </Button>
          </>
        }
      />

      {empty ? (
        <div className="border-border bg-card rounded-lg border px-6 py-16 text-center">
          <h2 className="text-base font-semibold">{d.portfolio.empty.title}</h2>
          <p className="text-muted-foreground mx-auto mt-2 max-w-md text-sm leading-relaxed">
            {d.portfolio.empty.body}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button onClick={openNew}>
              <LuPlus aria-hidden />
              {d.common.actions.add}
            </Button>
            <Button variant="outline" onClick={loadSample}>
              {d.common.actions.loadSample}
            </Button>
          </div>
        </div>
      ) : null}

      {holdings.length > 0 ? (
        <div className="flex flex-col gap-8">
          <StatRow>
            <Stat
              label={d.portfolio.summary.marketValue}
              value={format.money(totals.marketValue)}
              hint={`${d.portfolio.summary.cost} ${format.money(totals.cost)}`}
            />
            <Stat
              highlight
              label={d.portfolio.summary.annualDividend}
              value={format.money(totals.annualDividend)}
              tone="positive"
              hint={`${d.portfolio.summary.monthlyAverage} ${format.money(totals.monthlyAverage)}`}
            />
            <Stat
              label={d.portfolio.summary.yieldOnCost}
              value={format.percent(totals.yieldOnCostPct)}
              hint={`${d.portfolio.summary.portfolioYield} ${format.percent(totals.yieldPct)}`}
            />
          </StatRow>

          <PortfolioTable
            holdings={holdings}
            totalValue={totals.marketValue}
            onEdit={openEdit}
            onRemove={remove}
          />

          <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-2">
            <Panel>
              <h3 className="text-sm font-semibold">{d.portfolio.calendar.title}</h3>
              <p className="text-muted-foreground mt-1 mb-6 text-sm">
                {d.portfolio.calendar.subtitle}
              </p>
              <DividendCalendar holdings={holdings} />
            </Panel>

            <Panel>
              <h3 className="mb-5 text-sm font-semibold">{d.portfolio.allocation}</h3>
              <DonutChart
                items={holdings.map((holding) => ({
                  label: holding.symbol,
                  value: metricsFor(holding).marketValue,
                }))}
                formatValue={(value) => format.money(value)}
                formatShare={(percent) => format.percent(percent, 1)}
                otherLabel={d.common.other}
              />
            </Panel>

            <Section title={d.common.sections.results} className="py-0">
              <StatList>
                <StatListItem
                  label={d.portfolio.summary.gain}
                  value={format.signedMoney(totals.gain)}
                  tone={totals.gain >= 0 ? 'positive' : 'negative'}
                  hint={format.percent(totals.gainPct, 1)}
                />
                <StatListItem
                  label={d.portfolio.summary.positions}
                  value={format.number(totals.positions)}
                />
                <StatListItem
                  label={d.portfolio.summary.monthlyAverage}
                  value={format.money(totals.monthlyAverage)}
                />
              </StatList>
            </Section>
          </div>
        </div>
      ) : null}

      <HoldingFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        holding={editing}
        onSave={upsert}
      />
    </>
  )
}
