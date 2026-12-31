import { useState, type ReactNode } from 'react'
import { useDict } from '@/shared/i18n'
import { cagrPct, fundSchedule } from '@/shared/lib/finance'
import { useDocumentTitle } from '@/shared/lib/use-document-title'
import { useFormat } from '@/shared/lib/use-format'
import { AreaChart } from '@/shared/ui/area-chart'
import { CalculatorShell } from '@/shared/ui/calculator-shell'
import { LabeledNumber } from '@/shared/ui/labeled-number'
import { Note } from '@/shared/ui/note'
import { PageHeader } from '@/shared/ui/page-header'
import { Panel } from '@/shared/ui/section'
import { Segmented } from '@/shared/ui/segmented'
import { Stat, StatList, StatListItem, StatRow } from '@/shared/ui/stat'

type Mode = 'fees' | 'cagr'

export function FundsPage() {
  const t = useDict().funds
  useDocumentTitle(t.title)
  const [mode, setMode] = useState<Mode>('fees')

  const tabs = (
    <Segmented
      size="sm"
      value={mode}
      onChange={setMode}
      options={[
        { value: 'fees', label: t.tabs.fees },
        { value: 'cagr', label: t.tabs.cagr },
      ]}
    />
  )

  return (
    <>
      <PageHeader title={t.title} description={t.subtitle} />
      {mode === 'fees' ? <FeesPanel tabs={tabs} /> : <CagrPanel tabs={tabs} />}
    </>
  )
}

function FeesPanel({ tabs }: { tabs: ReactNode }) {
  const d = useDict()
  const format = useFormat()
  const t = d.funds
  const [principal, setPrincipal] = useState(100_000)
  const [monthly, setMonthly] = useState(5_000)
  const [gross, setGross] = useState(8)
  const [years, setYears] = useState(20)
  const [funds, setFunds] = useState([
    { feePct: 0.5, loadPct: 0 },
    { feePct: 2, loadPct: 1.5 },
  ])

  const patch = (index: number, change: Partial<(typeof funds)[number]>) =>
    setFunds((current) =>
      current.map((fund, position) => (position === index ? { ...fund, ...change } : fund)),
    )

  const names = [t.fundA, t.fundB]
  const plan = { principal, monthly, grossReturnPct: gross, years }
  const paths = funds.map((fund) =>
    fundSchedule({ ...plan, feePct: fund.feePct, frontLoadPct: fund.loadPct }),
  )
  const finals = paths.map((path) => path[path.length - 1])
  const free = fundSchedule({ ...plan, feePct: 0, frontLoadPct: 0 })
  const ideal = free[free.length - 1]
  const best = Math.max(...finals)
  const gap = best - Math.min(...finals)

  return (
    <CalculatorShell
      formTitle={d.common.sections.assumptions}
      summary={{ label: t.results.gap, value: format.money(gap) }}
      form={
        <>
          {tabs}
          <LabeledNumber
            id="principal"
            text={t.fields.principal}
            value={principal}
            onChange={setPrincipal}
            prefix="฿"
          />
          <LabeledNumber
            id="monthly"
            text={t.fields.monthly}
            value={monthly}
            onChange={setMonthly}
            prefix="฿"
          />
          <LabeledNumber
            id="gross"
            text={t.fields.gross}
            value={gross}
            onChange={setGross}
            suffix="%"
            decimals={2}
            max={40}
          />
          <LabeledNumber
            id="years"
            text={t.fields.years}
            value={years}
            onChange={(value) => setYears(Math.round(value))}
            suffix={d.common.units.years}
            min={1}
            max={60}
          />
          {funds.map((fund, index) => (
            <fieldset key={index} className="border-border flex flex-col gap-4 rounded-md border p-3">
              <legend className="px-1 text-sm font-semibold">{names[index]}</legend>
              <LabeledNumber
                id={`fee-${index}`}
                text={t.fields.fee}
                value={fund.feePct}
                onChange={(feePct) => patch(index, { feePct })}
                suffix="%"
                decimals={2}
                max={10}
              />
              <LabeledNumber
                id={`load-${index}`}
                text={t.fields.load}
                value={fund.loadPct}
                onChange={(loadPct) => patch(index, { loadPct })}
                suffix="%"
                decimals={2}
                max={10}
              />
            </fieldset>
          ))}
        </>
      }
    >
      <StatRow>
        {finals.map((value, index) => (
          <Stat
            key={index}
            label={`${names[index]} ${t.results.final}`}
            value={format.money(value)}
            hint={`${t.results.feeCost} ${format.money(Math.max(0, ideal - value))}`}
          />
        ))}
        <Stat
          highlight
          label={t.results.gap}
          value={format.money(gap)}
          tone={gap > 0 ? 'negative' : 'default'}
          hint={best > 0 ? `${format.percent((gap / best) * 100, 1)} ${t.results.gapHint}` : undefined}
        />
      </StatRow>
      <Panel>
        <h3 className="mb-4 text-sm font-semibold">{t.results.chart}</h3>
        <AreaChart
          categories={paths[0].map((_, index) => index + 1)}
          formatCategory={(year) => `${year} ${d.common.units.yearsShort}`}
          formatValue={(value) => format.compact(value)}
          formatTooltip={(value) => format.money(value)}
          series={paths.map((values, index) => ({
            key: names[index],
            label: names[index],
            color: `var(--chart-${index + 1})`,
            values,
          }))}
        />
      </Panel>
      <StatList className="max-w-md">
        <StatListItem
          label={t.results.invested}
          value={format.money(principal + monthly * 12 * paths[0].length)}
        />
      </StatList>
      <Note>{t.feeNote}</Note>
    </CalculatorShell>
  )
}

function CagrPanel({ tabs }: { tabs: ReactNode }) {
  const d = useDict()
  const format = useFormat()
  const t = d.funds
  const [start, setStart] = useState(100_000)
  const [end, setEnd] = useState(150_000)
  const [held, setHeld] = useState(5)

  const cagr = cagrPct(start, end, held)
  const answer = cagr === null ? '-' : format.percent(cagr)
  // Whole years, then the exact end point when the holding period is not whole.
  const points = Array.from({ length: Math.floor(held) + 1 }, (_, year) => year)
  if (held > points[points.length - 1]) points.push(held)

  return (
    <CalculatorShell
      formTitle={d.common.sections.assumptions}
      summary={{ label: t.results.cagr, value: answer }}
      form={
        <>
          {tabs}
          <LabeledNumber
            id="start"
            text={t.fields.start}
            value={start}
            onChange={setStart}
            prefix="฿"
            decimals={2}
          />
          <LabeledNumber
            id="end"
            text={t.fields.end}
            value={end}
            onChange={setEnd}
            prefix="฿"
            decimals={2}
          />
          <LabeledNumber
            id="held"
            text={t.fields.held}
            value={held}
            onChange={setHeld}
            suffix={d.common.units.years}
            decimals={2}
            min={0.1}
            max={60}
          />
        </>
      }
    >
      <StatRow>
        <Stat
          highlight
          label={t.results.cagr}
          value={answer}
          tone={cagr === null ? 'default' : cagr >= 0 ? 'positive' : 'negative'}
        />
        <Stat
          label={t.results.total}
          value={start > 0 ? format.percent(((end - start) / start) * 100) : '-'}
        />
        <Stat label={t.results.gain} value={format.signedMoney(end - start)} />
      </StatRow>
      {cagr === null ? null : (
        <Panel>
          <h3 className="mb-4 text-sm font-semibold">{t.results.cagrChart}</h3>
          <AreaChart
            categories={points}
            formatCategory={(year) =>
              `${format.number(year, Number.isInteger(year) ? 0 : 1)} ${d.common.units.yearsShort}`
            }
            formatValue={(value) => format.compact(value)}
            formatTooltip={(value) => format.money(value, 2)}
            series={[
              {
                key: 'value',
                label: t.results.value,
                color: 'var(--chart-1)',
                area: true,
                values: points.map((year) => start * Math.pow(1 + cagr / 100, year)),
              },
            ]}
          />
        </Panel>
      )}
      <Note>{t.cagrNote}</Note>
    </CalculatorShell>
  )
}
