import { useMemo, useState } from 'react'
import { useDict } from '@/shared/i18n'
import {
  capitalForIncome,
  compoundSchedule,
  contributionForTarget,
  yearsToTarget,
} from '@/shared/lib/finance'
import { useDocumentTitle } from '@/shared/lib/use-document-title'
import { useFormat } from '@/shared/lib/use-format'
import { CalculatorShell } from '@/shared/ui/calculator-shell'
import { DataTable, TableHead, Td, Th, Tr } from '@/shared/ui/data-table'
import { Field } from '@/shared/ui/field'
import { AreaChart } from '@/shared/ui/area-chart'
import { NumberField } from '@/shared/ui/number-field'
import { PageHeader } from '@/shared/ui/page-header'
import { Panel, Section } from '@/shared/ui/section'
import { Segmented } from '@/shared/ui/segmented'
import { Stat, StatList, StatListItem, StatRow } from '@/shared/ui/stat'

type Mode = 'howLong' | 'howMuch'

export function DcaPage() {
  const d = useDict()
  const format = useFormat()
  useDocumentTitle(d.dca.title)

  const [mode, setMode] = useState<Mode>('howLong')
  const [targetMonthly, setTargetMonthly] = useState(30_000)
  const [netYieldPct, setNetYieldPct] = useState(4.5)
  const [current, setCurrent] = useState(500_000)
  const [monthly, setMonthly] = useState(15_000)
  const [returnPct, setReturnPct] = useState(8)
  const [inflationPct, setInflationPct] = useState(2.5)
  const [horizon, setHorizon] = useState(15)

  const capitalNeeded = capitalForIncome(targetMonthly * 12, netYieldPct)

  const years = useMemo(
    () =>
      capitalNeeded === null
        ? null
        : yearsToTarget({
            target: capitalNeeded,
            principal: current,
            contribution: monthly,
            annualReturnPct: returnPct,
            periodsPerYear: 12,
            inflationPct,
          }),
    [capitalNeeded, current, monthly, returnPct, inflationPct],
  )

  const requiredMonthly = useMemo(
    () =>
      capitalNeeded === null
        ? null
        : contributionForTarget({
            target: capitalNeeded,
            principal: current,
            annualReturnPct: returnPct,
            years: horizon,
            periodsPerYear: 12,
            inflationPct,
          }),
    [capitalNeeded, current, returnPct, horizon, inflationPct],
  )

  const activeMonthly = mode === 'howLong' ? monthly : (requiredMonthly ?? 0)
  const chartYears = Math.max(
    3,
    Math.ceil(mode === 'howLong' ? Math.min(years ?? horizon, 60) + 1 : horizon),
  )

  const schedule = useMemo(
    () =>
      compoundSchedule({
        principal: current,
        contribution: activeMonthly,
        annualReturnPct: returnPct,
        years: chartYears,
        periodsPerYear: 12,
        inflationPct,
      }),
    [current, activeMonthly, returnPct, chartYears, inflationPct],
  )

  const yearsAway = mode === 'howLong' ? years : horizon
  const capitalAtTarget =
    capitalNeeded === null || yearsAway === null
      ? null
      : capitalNeeded * Math.pow(1 + inflationPct / 100, yearsAway)

  const incomeNow = (current * netYieldPct) / 100 / 12
  const progressPct = capitalNeeded && capitalNeeded > 0 ? (current / capitalNeeded) * 100 : 0
  const shortfall = capitalNeeded === null ? null : Math.max(0, capitalNeeded - current)

  const milestones = useMemo(() => {
    if (capitalNeeded === null) return []
    return [0.25, 0.5, 0.75, 1].map((share) => ({
      share,
      income: targetMonthly * share,
      years: yearsToTarget({
        target: capitalNeeded * share,
        principal: current,
        contribution: activeMonthly,
        annualReturnPct: returnPct,
        periodsPerYear: 12,
        inflationPct,
      }),
    }))
  }, [capitalNeeded, targetMonthly, current, activeMonthly, returnPct, inflationPct])

  return (
    <>
      <PageHeader title={d.dca.title} description={d.dca.subtitle} />

      <CalculatorShell
        formTitle={d.common.sections.assumptions}
        summary={
          mode === 'howLong'
            ? {
                label: d.dca.results.yearsNeeded,
                value: years === null ? '-' : `${format.years(years)} ${d.common.units.years}`,
              }
            : {
                label: d.dca.results.monthlyNeeded,
                value: requiredMonthly === null ? '-' : format.money(requiredMonthly),
              }
        }
        form={
          <>
            <Segmented
              size="sm"
              value={mode}
              onChange={setMode}
              options={[
                { value: 'howLong', label: d.dca.tabs.howLong },
                { value: 'howMuch', label: d.dca.tabs.howMuch },
              ]}
            />

            <Field
              label={d.dca.fields.targetMonthlyIncome.label}
              help={d.dca.fields.targetMonthlyIncome.help}
              htmlFor="target"
            >
              <NumberField
                id="target"
                value={targetMonthly}
                onChange={setTargetMonthly}
                prefix="฿"
              />
            </Field>

            <Field
              label={d.dca.fields.netYield.label}
              help={d.dca.fields.netYield.help}
              htmlFor="net-yield"
            >
              <NumberField
                id="net-yield"
                value={netYieldPct}
                onChange={setNetYieldPct}
                suffix="%"
                decimals={2}
                min={0.1}
                max={30}
              />
            </Field>

            <Field
              label={d.dca.fields.currentPortfolio.label}
              help={d.dca.fields.currentPortfolio.help}
              htmlFor="current"
            >
              <NumberField id="current" value={current} onChange={setCurrent} prefix="฿" />
            </Field>

            {mode === 'howLong' ? (
              <Field
                label={d.dca.fields.monthlyContribution.label}
                help={d.dca.fields.monthlyContribution.help}
                htmlFor="monthly"
              >
                <NumberField id="monthly" value={monthly} onChange={setMonthly} prefix="฿" />
              </Field>
            ) : (
              <Field
                label={d.dca.fields.horizon.label}
                help={d.dca.fields.horizon.help}
                htmlFor="horizon"
              >
                <NumberField
                  id="horizon"
                  value={horizon}
                  onChange={(value) => setHorizon(Math.round(value))}
                  suffix={d.common.units.years}
                  min={1}
                  max={50}
                />
              </Field>
            )}

            <Field
              label={d.dca.fields.annualReturn.label}
              help={d.dca.fields.annualReturn.help}
              htmlFor="return"
            >
              <NumberField
                id="return"
                value={returnPct}
                onChange={setReturnPct}
                suffix="%"
                decimals={2}
                max={30}
              />
            </Field>

            <Field
              label={d.dca.fields.inflation.label}
              help={d.dca.fields.inflation.help}
              htmlFor="dca-inflation"
            >
              <NumberField
                id="dca-inflation"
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
            label={d.dca.results.capitalNeeded}
            value={capitalNeeded === null ? '—' : format.money(capitalNeeded)}
            hint={d.dca.results.capitalNeededHint}
          />

          {mode === 'howLong' ? (
            <Stat
              highlight
              label={d.dca.results.yearsNeeded}
              value={years === null ? '—' : `${format.years(years)} ${d.common.units.years}`}
              tone={years === null ? 'negative' : 'positive'}
              hint={years === null ? d.dca.results.neverReached : undefined}
            />
          ) : (
            <Stat
              highlight
              label={d.dca.results.monthlyNeeded}
              value={requiredMonthly === null ? '—' : format.money(requiredMonthly)}
              tone="positive"
              hint={
                requiredMonthly === null
                  ? undefined
                  : `${d.dca.results.yearlyNeeded} ${format.money(requiredMonthly * 12)}`
              }
            />
          )}

          <Stat
            label={d.dca.results.progress}
            value={format.percent(Math.min(100, progressPct), 1)}
            hint={
              shortfall === null
                ? undefined
                : shortfall <= 0
                  ? d.dca.results.reached
                  : `${d.dca.results.shortfall} ${format.money(shortfall)}`
            }
          />
        </StatRow>

        <Panel>
          <h3 className="mb-4 text-sm font-semibold">{d.dca.results.chartTitle}</h3>
          <AreaChart
            categories={schedule.rows.map((row) => row.year)}
            formatCategory={(year) => `${year} ${d.common.units.yearsShort}`}
            formatValue={(value) => format.compact(value)}
            formatTooltip={(value) => format.money(value)}
            height={280}
            reference={
              capitalNeeded === null
                ? undefined
                : { value: capitalNeeded, label: d.common.target }
            }
            series={[
              {
                key: 'balance',
                label: d.fire.compound.results.legendBalance,
                color: 'var(--chart-1)',
                values: schedule.rows.map((row) => row.realBalance),
                area: true,
              },
              {
                key: 'contributed',
                label: d.fire.compound.results.legendContributed,
                color: 'var(--muted-foreground)',
                values: schedule.rows.map((row) => row.realContributed),
                dashed: true,
              },
            ]}
          />
        </Panel>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-2">
          <Section title={d.common.sections.results} className="py-0">
            <StatList>
              <StatListItem label={d.dca.results.incomeNow} value={format.money(incomeNow)} />
              <StatListItem
                label={d.dca.fields.targetMonthlyIncome.label}
                value={format.money(targetMonthly)}
              />
              <StatListItem
                label={d.dca.fields.monthlyContribution.label}
                value={format.money(activeMonthly)}
              />
              <StatListItem
                highlight
                label={d.dca.results.atTarget}
                value={capitalAtTarget === null ? '-' : format.money(capitalAtTarget)}
              />
            </StatList>
          </Section>

          <Section title={d.dca.results.milestone} className="py-0">
            <DataTable dense>
              <TableHead>
                <Th>{d.dca.results.milestoneIncome}</Th>
                <Th numeric>{d.dca.results.capitalNeeded}</Th>
                <Th numeric>{d.dca.results.milestoneYears}</Th>
              </TableHead>
              <tbody>
                {milestones.map((milestone) => (
                  <Tr key={milestone.share} highlight={milestone.share === 1}>
                    <Td className="font-medium tabular-nums">{format.money(milestone.income)}</Td>
                    <Td numeric muted>
                      {capitalNeeded === null ? '—' : format.money(capitalNeeded * milestone.share)}
                    </Td>
                    <Td numeric>
                      {milestone.years === null
                        ? '—'
                        : `${format.years(milestone.years)} ${d.common.units.years}`}
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </DataTable>
          </Section>
        </div>
      </CalculatorShell>
    </>
  )
}
