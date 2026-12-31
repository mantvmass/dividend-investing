import { useState } from 'react'
import { useDict } from '@/shared/i18n'
import {
  MAX_WITHDRAWAL_YEARS,
  simulateWithdrawal,
  sustainableWithdrawal,
} from '@/shared/lib/finance'
import { useDocumentTitle } from '@/shared/lib/use-document-title'
import { useFormat } from '@/shared/lib/use-format'
import { AreaChart } from '@/shared/ui/area-chart'
import { CalculatorShell } from '@/shared/ui/calculator-shell'
import { LabeledNumber } from '@/shared/ui/labeled-number'
import { Note } from '@/shared/ui/note'
import { PageHeader } from '@/shared/ui/page-header'
import { Panel } from '@/shared/ui/section'
import { Stat, StatRow } from '@/shared/ui/stat'

export function WithdrawPage() {
  const d = useDict()
  const format = useFormat()
  const t = d.withdraw
  useDocumentTitle(t.title)

  const [portfolio, setPortfolio] = useState(10_000_000)
  const [monthly, setMonthly] = useState(40_000)
  const [returnPct, setReturnPct] = useState(5)
  const [inflationPct, setInflationPct] = useState(2.5)
  const [years, setYears] = useState(30)

  const shared = { portfolio, annualReturnPct: returnPct, inflationPct }
  const result = simulateWithdrawal({ ...shared, monthlyWithdrawal: monthly })
  const maxMonthly = sustainableWithdrawal({ ...shared, years })

  const covered = result.monthsCovered
  const parts =
    covered === null
      ? [t.results.forever]
      : [
          `${Math.floor(covered / 12)} ${d.common.units.years}`,
          covered % 12 > 0 ? `${covered % 12} ${t.results.months}` : '',
        ]
  const lasts = parts.filter(Boolean).join(' ')
  const balances = [portfolio, ...result.balances]

  return (
    <>
      <PageHeader title={t.title} description={t.subtitle} />
      <CalculatorShell
        formTitle={d.common.sections.assumptions}
        summary={{ label: t.results.lasts, value: lasts }}
        form={
          <>
            <LabeledNumber
              id="portfolio"
              text={t.fields.portfolio}
              value={portfolio}
              onChange={setPortfolio}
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
              id="return"
              text={t.fields.annualReturn}
              value={returnPct}
              onChange={setReturnPct}
              suffix="%"
              decimals={2}
              max={30}
            />
            <LabeledNumber
              id="inflation"
              text={t.fields.inflation}
              value={inflationPct}
              onChange={setInflationPct}
              suffix="%"
              decimals={2}
              max={20}
            />
            <LabeledNumber
              id="years"
              text={t.fields.years}
              value={years}
              onChange={(value) => setYears(Math.round(value))}
              suffix={d.common.units.years}
              min={1}
              max={MAX_WITHDRAWAL_YEARS}
            />
          </>
        }
      >
        <StatRow>
          <Stat
            highlight
            label={t.results.lasts}
            value={lasts}
            tone={covered === null || covered >= years * 12 ? 'positive' : 'negative'}
          />
          <Stat
            label={t.results.maxMonthly}
            value={format.money(maxMonthly)}
            hint={`${t.results.maxMonthlyHint} ${years} ${d.common.units.years}`}
          />
          <Stat
            label={t.results.rate}
            value={portfolio > 0 ? format.percent(((monthly * 12) / portfolio) * 100) : '-'}
            hint={t.results.rateHint}
          />
        </StatRow>
        <Panel>
          <h3 className="mb-4 text-sm font-semibold">{t.results.chart}</h3>
          <AreaChart
            categories={balances.map((_, year) => year)}
            formatCategory={(year) => `${year} ${d.common.units.yearsShort}`}
            formatValue={(value) => format.compact(value)}
            formatTooltip={(value) => format.money(value)}
            series={[
              {
                key: 'balance',
                label: t.results.balance,
                color: 'var(--chart-1)',
                values: balances,
                area: true,
              },
            ]}
          />
        </Panel>
        <Note>{t.note}</Note>
      </CalculatorShell>
    </>
  )
}
