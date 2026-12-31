import { useMemo, useState } from 'react'
import { useDict } from '@/shared/i18n'
import {
  chowderNumber,
  discountToFairValuePct,
  dividendYieldPct,
  futureDividendPerShare,
  gordonGrowthValue,
  payoutRatioPct,
  priceForTargetYield,
  sharesForIncome,
  yearsToDouble,
  yieldOnCostPct,
} from '@/shared/lib/finance'
import { useDocumentTitle } from '@/shared/lib/use-document-title'
import { useFormat } from '@/shared/lib/use-format'
import { CalculatorShell } from '@/shared/ui/calculator-shell'
import { Field } from '@/shared/ui/field'
import { AreaChart } from '@/shared/ui/area-chart'
import { NumberField } from '@/shared/ui/number-field'
import { PageHeader } from '@/shared/ui/page-header'
import { Marked } from '@/shared/ui/marked'
import { Panel, Section } from '@/shared/ui/section'
import { Stat, StatList, StatListItem, StatRow } from '@/shared/ui/stat'
import { TextField } from '@/shared/ui/text-field'

export function ValuationPage() {
  const d = useDict()
  const format = useFormat()
  useDocumentTitle(d.valuation.title)

  const [symbol, setSymbol] = useState('ADVANC')
  const [price, setPrice] = useState(280)
  const [dps, setDps] = useState(9.5)
  const [cost, setCost] = useState(210)
  const [eps, setEps] = useState(12)
  const [growth, setGrowth] = useState(4)
  const [requiredReturn, setRequiredReturn] = useState(9)
  const [targetYield, setTargetYield] = useState(5)
  const [targetIncome, setTargetIncome] = useState(120_000)

  const currentYield = dividendYieldPct(dps, price)
  const yoc = yieldOnCostPct(dps, cost)
  const payout = payoutRatioPct(dps, eps)
  const fairValue = gordonGrowthValue({
    dividendPerShare: dps,
    requiredReturnPct: requiredReturn,
    growthPct: growth,
  })
  const marginPct = fairValue === null ? null : discountToFairValuePct(price, fairValue)
  const targetPrice = priceForTargetYield(dps, targetYield)
  const chowder = currentYield === null ? null : chowderNumber(currentYield, growth)
  const doubleIn = yearsToDouble(growth)
  const dpsIn10 = futureDividendPerShare(dps, growth, 10)
  const yocIn10 = yieldOnCostPct(dpsIn10, cost)
  const shares = sharesForIncome(targetIncome, dps)

  const dpsCurve = useMemo(
    () => Array.from({ length: 16 }, (_, year) => futureDividendPerShare(dps, growth, year)),
    [dps, growth],
  )

  return (
    <>
      <PageHeader title={d.valuation.title} description={d.valuation.subtitle} />

      <CalculatorShell
        formTitle={d.common.sections.assumptions}
        summary={{
          label: d.valuation.results.fairValue,
          value: fairValue === null ? '-' : format.money(fairValue, 2),
        }}
        form={
          <>
            <Field label={d.valuation.fields.symbol.label} htmlFor="symbol">
              <TextField
                id="symbol"
                ticker
                value={symbol}
                maxLength={12}
                onChange={(event) => setSymbol(event.target.value)}
              />
            </Field>

            <Field
              label={d.valuation.fields.price.label}
              help={d.valuation.fields.price.help}
              htmlFor="price"
            >
              <NumberField id="price" value={price} onChange={setPrice} prefix="฿" decimals={2} />
            </Field>

            <Field
              label={d.valuation.fields.dps.label}
              help={d.valuation.fields.dps.help}
              htmlFor="dps"
            >
              <NumberField id="dps" value={dps} onChange={setDps} prefix="฿" decimals={2} />
            </Field>

            <Field
              label={d.valuation.fields.cost.label}
              help={d.valuation.fields.cost.help}
              htmlFor="cost"
            >
              <NumberField id="cost" value={cost} onChange={setCost} prefix="฿" decimals={2} />
            </Field>

            <Field
              label={d.valuation.fields.eps.label}
              help={d.valuation.fields.eps.help}
              htmlFor="eps"
            >
              <NumberField id="eps" value={eps} onChange={setEps} prefix="฿" decimals={2} />
            </Field>

            <Field
              label={d.valuation.fields.growth.label}
              help={d.valuation.fields.growth.help}
              htmlFor="growth"
            >
              <NumberField
                id="growth"
                value={growth}
                onChange={setGrowth}
                suffix="%"
                decimals={2}
                max={30}
              />
            </Field>

            <Field
              label={d.valuation.fields.requiredReturn.label}
              help={d.valuation.fields.requiredReturn.help}
              htmlFor="required"
            >
              <NumberField
                id="required"
                value={requiredReturn}
                onChange={setRequiredReturn}
                suffix="%"
                decimals={2}
                max={40}
              />
            </Field>

            <Field
              label={d.valuation.fields.targetYield.label}
              help={d.valuation.fields.targetYield.help}
              htmlFor="target-yield"
            >
              <NumberField
                id="target-yield"
                value={targetYield}
                onChange={setTargetYield}
                suffix="%"
                decimals={2}
                min={0.1}
                max={40}
              />
            </Field>

            <Field
              label={d.valuation.fields.targetIncome.label}
              help={d.valuation.fields.targetIncome.help}
              htmlFor="target-income"
            >
              <NumberField
                id="target-income"
                value={targetIncome}
                onChange={setTargetIncome}
                prefix="฿"
              />
            </Field>
          </>
        }
      >
        <StatRow>
          <Stat label={d.valuation.results.currentYield} value={format.percent(currentYield)} />
          <Stat
            highlight
            label={d.valuation.results.yieldOnCost}
            value={format.percent(yoc)}
            tone="positive"
          />
          <Stat
            label={d.valuation.results.payoutRatio}
            value={format.percent(payout, 1)}
            tone={payout !== null && payout > 90 ? 'negative' : 'default'}
          />
        </StatRow>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-2">
          <Section title={d.common.sections.results} className="py-0">
            <StatList>
              <StatListItem
                highlight
                label={d.valuation.results.fairValue}
                value={fairValue === null ? '—' : format.money(fairValue, 2)}
                tone={marginPct === null ? 'default' : marginPct >= 0 ? 'positive' : 'negative'}
                hint={
                  marginPct === null
                    ? undefined
                    : `${format.percent(Math.abs(marginPct), 1)} ${
                        marginPct >= 0
                          ? d.valuation.results.undervalued
                          : d.valuation.results.overvalued
                      }`
                }
              />
              <StatListItem
                highlight
                label={d.valuation.results.priceForYield}
                value={targetPrice === null ? '—' : format.money(targetPrice, 2)}
              />
              <StatListItem
                label={d.valuation.results.chowder}
                value={format.percent(chowder, 1)}
              />
              <StatListItem
                label={d.valuation.results.yearsToDouble}
                value={
                  doubleIn === null ? '—' : `${format.years(doubleIn)} ${d.common.units.years}`
                }
              />
              <StatListItem
                label={d.valuation.results.dpsIn10}
                value={format.money(dpsIn10, 2)}
                hint={format.percent(yocIn10)}
              />
              <StatListItem
                label={d.valuation.results.sharesNeeded}
                value={shares === null ? '—' : format.number(Math.ceil(shares))}
                hint={shares === null ? undefined : format.money(Math.ceil(shares) * price)}
              />
            </StatList>
          </Section>

          <Section title={d.common.sections.notes} className="py-0">
            <ul className="text-muted-foreground space-y-3 text-sm leading-relaxed">
              <li><Marked text={d.valuation.notes.gordon} /></li>
              <li><Marked text={d.valuation.notes.payout} /></li>
              <li><Marked text={d.valuation.notes.chowder} /></li>
            </ul>
          </Section>
        </div>

        <Panel>
          <h3 className="mb-4 text-sm font-semibold">{d.valuation.results.growthChart}</h3>
          <AreaChart
            categories={dpsCurve.map((_, index) => index)}
            formatCategory={(year) => `${year} ${d.common.units.yearsShort}`}
            formatValue={(value) => format.money(value, 2)}
            height={240}
            series={[
              {
                key: 'dps',
                label: d.valuation.fields.dps.label,
                color: 'var(--chart-1)',
                values: dpsCurve,
                area: true,
              },
            ]}
          />
        </Panel>
      </CalculatorShell>
    </>
  )
}
