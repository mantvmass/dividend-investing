import { useMemo, useState } from 'react'
import { useDict } from '@/shared/i18n'
import { compoundSchedule, planFire } from '@/shared/lib/finance'
import { useDocumentTitle } from '@/shared/lib/use-document-title'
import { useFormat } from '@/shared/lib/use-format'
import { CalculatorShell } from '@/shared/ui/calculator-shell'
import { Field } from '@/shared/ui/field'
import { AreaChart } from '@/shared/ui/area-chart'
import { NumberField } from '@/shared/ui/number-field'
import { PageHeader } from '@/shared/ui/page-header'
import { Panel, Section } from '@/shared/ui/section'
import { Segmented } from '@/shared/ui/segmented'
import { Stat, StatList, StatListItem, StatRow } from '@/shared/ui/stat'

type Tab = 'compound' | 'fire'

export function FirePage() {
  const d = useDict()
  useDocumentTitle(d.fire.title)

  const [tab, setTab] = useState<Tab>('compound')

  return (
    <>
      <PageHeader
        title={d.fire.title}
        description={d.fire.subtitle}
        actions={
          <div className="w-72 max-w-full">
            <Segmented
              size="sm"
              value={tab}
              onChange={setTab}
              options={[
                { value: 'compound', label: d.fire.tabs.compound },
                { value: 'fire', label: d.fire.tabs.fire },
              ]}
            />
          </div>
        }
      />

      {tab === 'compound' ? <CompoundPanel /> : <FirePanel />}
    </>
  )
}

function CompoundPanel() {
  const d = useDict()
  const format = useFormat()
  const c = d.fire.compound

  const [principal, setPrincipal] = useState(300_000)
  const [contribution, setContribution] = useState(10_000)
  const [periodsPerYear, setPeriodsPerYear] = useState(12)
  const [returnPct, setReturnPct] = useState(8)
  const [years, setYears] = useState(20)
  const [inflationPct, setInflationPct] = useState(2.5)

  const result = useMemo(
    () =>
      compoundSchedule({
        principal,
        contribution,
        annualReturnPct: returnPct,
        years,
        periodsPerYear,
        inflationPct,
      }),
    [principal, contribution, returnPct, years, periodsPerYear, inflationPct],
  )

  const multiple = result.totalContributed > 0 ? result.finalBalance / result.totalContributed : 0

  return (
    <CalculatorShell
      formTitle={d.common.sections.assumptions}
      summary={{ label: c.results.finalBalance, value: format.money(result.finalBalance) }}
      form={
        <>
          <Field
            label={c.fields.principal.label}
            help={c.fields.principal.help}
            htmlFor="c-principal"
          >
            <NumberField id="c-principal" value={principal} onChange={setPrincipal} prefix="฿" />
          </Field>

          <Field
            label={c.fields.contribution.label}
            help={c.fields.contribution.help}
            htmlFor="c-contribution"
          >
            <NumberField
              id="c-contribution"
              value={contribution}
              onChange={setContribution}
              prefix="฿"
            />
          </Field>

          <Field label={c.fields.frequency.label} help={c.fields.frequency.help}>
            <Segmented
              value={periodsPerYear}
              onChange={setPeriodsPerYear}
              size="sm"
              options={[
                { value: 12, label: c.fields.frequency.monthly },
                { value: 4, label: c.fields.frequency.quarterly },
                { value: 1, label: c.fields.frequency.yearly },
              ]}
            />
          </Field>

          <Field
            label={c.fields.annualReturn.label}
            help={c.fields.annualReturn.help}
            htmlFor="c-return"
          >
            <NumberField
              id="c-return"
              value={returnPct}
              onChange={setReturnPct}
              suffix="%"
              decimals={2}
              max={40}
            />
          </Field>

          <Field label={c.fields.years.label} help={c.fields.years.help} htmlFor="c-years">
            <NumberField
              id="c-years"
              value={years}
              onChange={(value) => setYears(Math.round(value))}
              suffix={d.common.units.years}
              min={1}
              max={60}
            />
          </Field>

          <Field
            label={c.fields.inflation.label}
            help={c.fields.inflation.help}
            htmlFor="c-inflation"
          >
            <NumberField
              id="c-inflation"
              value={inflationPct}
              onChange={setInflationPct}
              suffix="%"
              decimals={2}
              max={20}
            />
          </Field>
        </>
      }
    >
      <StatRow>
        <Stat highlight label={c.results.finalBalance} value={format.money(result.finalBalance)} />
        <Stat label={c.results.realBalance} value={format.money(result.finalRealBalance)} />
        <Stat
          label={c.results.interest}
          value={format.money(result.totalInterest)}
          tone="positive"
        />
      </StatRow>

      <Panel>
        <h3 className="mb-4 text-sm font-semibold">{c.results.chart}</h3>
        <AreaChart
          categories={result.rows.map((row) => row.year)}
          formatCategory={(year) => `${year} ${d.common.units.yearsShort}`}
          formatValue={(value) => format.compact(value)}
          formatTooltip={(value) => format.money(value)}
          height={280}
          series={[
            {
              key: 'balance',
              label: c.results.legendBalance,
              color: 'var(--chart-1)',
              values: result.rows.map((row) => row.balance),
              area: true,
            },
            {
              key: 'contributed',
              label: c.results.legendContributed,
              color: 'var(--muted-foreground)',
              values: result.rows.map((row) => row.contributed),
              dashed: true,
            },
          ]}
        />
      </Panel>

      <Section title={d.common.sections.results} className="py-0">
        <StatList className="max-w-md">
          <StatListItem
            label={c.results.contributed}
            value={format.money(result.totalContributed)}
          />
          <StatListItem label={c.results.multiple} value={`${format.number(multiple, 2)}×`} />
        </StatList>
      </Section>
    </CalculatorShell>
  )
}

function FirePanel() {
  const d = useDict()
  const format = useFormat()
  const p = d.fire.plan

  const [monthlyExpense, setMonthlyExpense] = useState(40_000)
  const [withdrawalRatePct, setWithdrawalRatePct] = useState(4)
  const [currentPortfolio, setCurrentPortfolio] = useState(1_500_000)
  const [monthlyContribution, setMonthlyContribution] = useState(25_000)
  const [returnPct, setReturnPct] = useState(8)
  const [inflationPct, setInflationPct] = useState(2.5)

  const result = planFire({
    annualExpense: monthlyExpense * 12,
    withdrawalRatePct,
    currentPortfolio,
    monthlyContribution,
    annualReturnPct: returnPct,
    inflationPct,
  })

  const chartYears = Math.max(3, Math.ceil((result.yearsToFire ?? 30) + 1))

  const schedule = useMemo(
    () =>
      compoundSchedule({
        principal: currentPortfolio,
        contribution: monthlyContribution,
        annualReturnPct: returnPct,
        years: Math.min(60, chartYears),
        periodsPerYear: 12,
        inflationPct,
      }),
    [currentPortfolio, monthlyContribution, returnPct, chartYears, inflationPct],
  )

  return (
    <CalculatorShell
      formTitle={d.common.sections.assumptions}
      summary={{
        label: p.results.yearsToFire,
        value:
          result.yearsToFire === null
            ? '-'
            : `${format.years(result.yearsToFire)} ${d.common.units.years}`,
      }}
      form={
        <>
          <Field
            label={p.fields.monthlyExpense.label}
            help={p.fields.monthlyExpense.help}
            htmlFor="f-expense"
          >
            <NumberField
              id="f-expense"
              value={monthlyExpense}
              onChange={setMonthlyExpense}
              prefix="฿"
            />
          </Field>

          <Field
            label={p.fields.withdrawalRate.label}
            help={p.fields.withdrawalRate.help}
            htmlFor="f-swr"
          >
            <NumberField
              id="f-swr"
              value={withdrawalRatePct}
              onChange={setWithdrawalRatePct}
              suffix="%"
              decimals={2}
              min={0.5}
              max={20}
            />
          </Field>

          <Field
            label={p.fields.currentPortfolio.label}
            help={p.fields.currentPortfolio.help}
            htmlFor="f-portfolio"
          >
            <NumberField
              id="f-portfolio"
              value={currentPortfolio}
              onChange={setCurrentPortfolio}
              prefix="฿"
            />
          </Field>

          <Field
            label={p.fields.monthlyContribution.label}
            help={p.fields.monthlyContribution.help}
            htmlFor="f-monthly"
          >
            <NumberField
              id="f-monthly"
              value={monthlyContribution}
              onChange={setMonthlyContribution}
              prefix="฿"
            />
          </Field>

          <Field
            label={p.fields.annualReturn.label}
            help={p.fields.annualReturn.help}
            htmlFor="f-return"
          >
            <NumberField
              id="f-return"
              value={returnPct}
              onChange={setReturnPct}
              suffix="%"
              decimals={2}
              max={40}
            />
          </Field>

          <Field
            label={p.fields.inflation.label}
            help={p.fields.inflation.help}
            htmlFor="f-inflation"
          >
            <NumberField
              id="f-inflation"
              value={inflationPct}
              onChange={setInflationPct}
              suffix="%"
              decimals={2}
              max={20}
            />
          </Field>
        </>
      }
    >
      <StatRow>
        <Stat
          label={p.results.fireNumber}
          value={result.fireNumber === null ? '—' : format.money(result.fireNumber)}
          hint={p.results.fireNumberHint}
        />
        <Stat
          highlight
          label={p.results.yearsToFire}
          value={
            result.yearsToFire === null
              ? '—'
              : `${format.years(result.yearsToFire)} ${d.common.units.years}`
          }
          tone={result.yearsToFire === null ? 'negative' : 'positive'}
          hint={result.yearsToFire === null ? p.results.never : undefined}
        />
        <Stat
          label={p.results.coverage}
          value={format.percent(Math.min(100, result.coveragePct), 1)}
        />
      </StatRow>

      <Panel>
        <h3 className="mb-4 text-sm font-semibold">{p.results.chart}</h3>
        <AreaChart
          categories={schedule.rows.map((row) => row.year)}
          formatCategory={(year) => `${year} ${d.common.units.yearsShort}`}
          formatValue={(value) => format.compact(value)}
          formatTooltip={(value) => format.money(value)}
          height={280}
          reference={
            result.fireNumber === null
              ? undefined
              : { value: result.fireNumber, label: d.common.target }
          }
          series={[
            {
              key: 'balance',
              label: d.fire.compound.results.legendBalance,
              color: 'var(--chart-1)',
              values: schedule.rows.map((row) => row.realBalance),
              area: true,
            },
          ]}
        />
      </Panel>

      <Section title={d.common.sections.results} className="py-0">
        <StatList className="max-w-md">
          <StatListItem
            highlight
            label={p.results.atTarget}
            value={
              result.fireNumberAtTarget === null ? '—' : format.money(result.fireNumberAtTarget)
            }
          />
          <StatListItem
            label={p.results.realReturn}
            value={format.percent(result.realReturnPct)}
            tone={result.realReturnPct <= 0 ? 'negative' : 'default'}
            hint={result.realReturnPct <= 0 ? p.results.negativeReal : undefined}
          />
          <StatListItem
            label={p.results.monthlyWithdrawal}
            value={format.money(result.monthlyIncomeAtFire)}
          />
          <StatListItem
            label={p.results.annualWithdrawal}
            value={format.money(result.monthlyIncomeAtFire * 12)}
          />
        </StatList>
      </Section>
    </CalculatorShell>
  )
}
