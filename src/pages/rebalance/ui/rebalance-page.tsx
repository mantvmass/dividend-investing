import { useEffect, useState } from 'react'
import { LuPlus, LuTrash2 } from 'react-icons/lu'
import { metricsFor, readHoldings } from '@/entities/holding'
import { useDict } from '@/shared/i18n'
import { rebalance } from '@/shared/lib/finance'
import { useDocumentTitle } from '@/shared/lib/use-document-title'
import { useFormat } from '@/shared/lib/use-format'
import { BarChart } from '@/shared/ui/bar-chart'
import { Button } from '@/shared/ui/button'
import { CalculatorShell } from '@/shared/ui/calculator-shell'
import { DataTable, TableHead, Td, Th, Tr } from '@/shared/ui/data-table'
import { Field } from '@/shared/ui/field'
import { LabeledNumber } from '@/shared/ui/labeled-number'
import { Note } from '@/shared/ui/note'
import { PageHeader } from '@/shared/ui/page-header'
import { Panel, Section } from '@/shared/ui/section'
import { Segmented } from '@/shared/ui/segmented'
import { Stat, StatRow } from '@/shared/ui/stat'
import { TextField } from '@/shared/ui/text-field'
import { readPlan, writePlan, type PlanAsset } from '../model/storage'

export function RebalancePage() {
  const d = useDict()
  const format = useFormat()
  const t = d.rebalance
  useDocumentTitle(t.title)

  const [assets, setAssets] = useState<PlanAsset[]>(
    () =>
      readPlan() ?? [
        { id: 1, name: t.defaults.thai, value: 450_000, targetPct: 40 },
        { id: 2, name: t.defaults.global, value: 250_000, targetPct: 30 },
        { id: 3, name: t.defaults.bond, value: 200_000, targetPct: 20 },
        { id: 4, name: t.defaults.gold, value: 100_000, targetPct: 10 },
      ],
  )
  const [newMoney, setNewMoney] = useState(0)
  const [buyOnly, setBuyOnly] = useState(false)
  const [edited, setEdited] = useState(false)

  // Only what the user changed is worth keeping, not the example.
  useEffect(() => {
    if (edited) writePlan(assets)
  }, [assets, edited])

  const change = (next: (current: PlanAsset[]) => PlanAsset[]) => {
    setEdited(true)
    setAssets(next)
  }
  const patch = (id: number, fields: Partial<PlanAsset>) =>
    change((current) =>
      current.map((asset) => (asset.id === id ? { ...asset, ...fields } : asset)),
    )

  const loadPortfolio = () => {
    const holdings = readHoldings()
    if (holdings.length === 0 || !window.confirm(t.confirmReplace)) return
    const equal = Math.round(10_000 / holdings.length) / 100
    change(() =>
      holdings.map((holding, index) => ({
        id: index + 1,
        name: holding.symbol,
        value: metricsFor(holding).marketValue,
        targetPct: equal,
      })),
    )
  }
  const hasPortfolio = readHoldings().length > 0

  const targetSum = assets.reduce((sum, asset) => sum + asset.targetPct, 0)
  const rows = rebalance({ assets, newMoney, buyOnly })
  const drift = rows
    ? Math.max(...rows.map((row) => Math.abs(row.currentPct - row.targetPct)))
    : null
  const traded = rows ? rows.reduce((sum, row) => sum + Math.abs(row.trade), 0) : null
  const after = rows ? rows.reduce((sum, row) => sum + row.finalValue, 0) : null
  const tradeText = traded === null ? '-' : format.money(traded)

  return (
    <>
      <PageHeader title={t.title} description={t.subtitle} />
      <CalculatorShell
        formTitle={t.assets}
        summary={{ label: t.results.trades, value: tradeText }}
        form={
          <>
            <Segmented
              size="sm"
              value={buyOnly}
              onChange={setBuyOnly}
              options={[
                { value: false, label: t.tabs.both },
                { value: true, label: t.tabs.buyOnly },
              ]}
            />
            <LabeledNumber
              id="new-money"
              text={t.fields.newMoney}
              value={newMoney}
              onChange={setNewMoney}
              prefix="฿"
            />
            {assets.map((asset) => (
              <div
                key={asset.id}
                className="border-border grid grid-cols-[minmax(0,1fr)_5.5rem] gap-2 rounded-md border p-3"
              >
                <Field label={t.fields.name} htmlFor={`name-${asset.id}`}>
                  <TextField
                    id={`name-${asset.id}`}
                    value={asset.name}
                    maxLength={30}
                    onChange={(event) => patch(asset.id, { name: event.target.value })}
                  />
                </Field>
                <div className="flex items-end justify-end">
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={assets.length === 1}
                    aria-label={`${t.removeAsset} ${asset.name}`}
                    onClick={() =>
                      change((current) => current.filter((item) => item.id !== asset.id))
                    }
                  >
                    <LuTrash2 aria-hidden />
                  </Button>
                </div>
                <LabeledNumber
                  id={`value-${asset.id}`}
                  text={{ label: t.fields.value }}
                  value={asset.value}
                  onChange={(value) => patch(asset.id, { value })}
                  prefix="฿"
                />
                <LabeledNumber
                  id={`target-${asset.id}`}
                  text={{ label: t.fields.target }}
                  value={asset.targetPct}
                  onChange={(targetPct) => patch(asset.id, { targetPct })}
                  suffix="%"
                  decimals={Number.isInteger(asset.targetPct) ? 0 : 2}
                  max={100}
                />
              </div>
            ))}
            <Button
              variant="outline"
              onClick={() =>
                change((current) => [
                  ...current,
                  {
                    id: Math.max(0, ...current.map((asset) => asset.id)) + 1,
                    name: `${t.assets} ${current.length + 1}`,
                    value: 0,
                    targetPct: 0,
                  },
                ])
              }
            >
              <LuPlus aria-hidden />
              {t.addAsset}
            </Button>
            {hasPortfolio ? (
              <Button variant="ghost" onClick={loadPortfolio}>
                {t.fromPortfolio}
              </Button>
            ) : null}
          </>
        }
      >
        <StatRow>
          <Stat highlight label={t.results.trades} value={tradeText} />
          <Stat
            label={t.results.drift}
            value={drift === null ? '-' : format.percent(drift, 1)}
          />
          <Stat label={t.results.total} value={after === null ? '-' : format.money(after)} />
        </StatRow>

        {Math.abs(targetSum - 100) > 0.1 && targetSum > 0 ? (
          <p role="status" className="text-negative text-sm">
            {t.results.targetSum} {format.percent(targetSum, 1)} {t.results.targetSumHint}
          </p>
        ) : null}
        {buyOnly && newMoney <= 0 ? (
          <p role="status" className="text-muted-foreground text-sm">
            {t.results.needMoney}
          </p>
        ) : null}

        {rows === null ? (
          <Note>{t.results.empty}</Note>
        ) : (
          <>
            <Section title={t.results.plan} className="py-0">
              <DataTable dense>
                <TableHead>
                  <Th>{t.fields.name}</Th>
                  <Th numeric highlight>
                    {t.results.trade}
                  </Th>
                  <Th numeric>{t.results.now}</Th>
                  <Th numeric>{t.results.goal}</Th>
                  <Th numeric>{t.results.after}</Th>
                </TableHead>
                <tbody>
                  {rows.map((row, index) => {
                    const hold = Math.abs(row.trade) < 0.5
                    return (
                      <Tr key={assets[index].id}>
                        <Td className="max-w-40 truncate font-medium">{assets[index].name}</Td>
                        <Td
                          numeric
                          highlight={!hold}
                          className={
                            hold ? 'bg-highlight-soft' : row.trade > 0 ? 'text-positive' : 'text-negative'
                          }
                        >
                          {hold
                            ? t.results.hold
                            : `${row.trade > 0 ? t.results.buy : t.results.sell} ${format.money(Math.abs(row.trade))}`}
                        </Td>
                        <Td numeric muted>
                          {format.percent(row.currentPct, 1)}
                        </Td>
                        <Td numeric muted>
                          {format.percent(row.targetPct, 1)}
                        </Td>
                        <Td numeric>{format.percent(row.finalPct, 1)}</Td>
                      </Tr>
                    )
                  })}
                </tbody>
              </DataTable>
            </Section>
            <Panel>
              <h3 className="mb-4 text-sm font-semibold">{t.results.chart}</h3>
              <BarChart
                categories={assets.map((asset) => asset.name)}
                series={[
                  {
                    label: t.results.now,
                    color: 'var(--chart-1)',
                    values: rows.map((row) => row.currentPct),
                  },
                  {
                    label: t.results.goal,
                    color: 'var(--chart-2)',
                    values: rows.map((row) => row.targetPct),
                  },
                ]}
                formatValue={(value) => format.percent(value, 0)}
                formatTooltip={(value) => format.percent(value, 1)}
              />
            </Panel>
          </>
        )}
        <Note>{t.note}</Note>
      </CalculatorShell>
    </>
  )
}
