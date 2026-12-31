import { useState, type ReactNode } from 'react'
import { THAI_SOURCES } from '../model/sources'
import { BracketTable, TaxNotes, TaxSources, TaxSteps } from './tax-reference'
import { useDict } from '@/shared/i18n'
import { dividendTaxCredit, thaiSaleTax } from '@/shared/lib/finance'
import { useFormat } from '@/shared/lib/use-format'
import { BarChart } from '@/shared/ui/bar-chart'
import { CalculatorShell } from '@/shared/ui/calculator-shell'
import { Field } from '@/shared/ui/field'
import { LabeledNumber } from '@/shared/ui/labeled-number'
import { Panel } from '@/shared/ui/section'
import { Segmented } from '@/shared/ui/segmented'
import { Stat, StatRow } from '@/shared/ui/stat'

export type TaxPanelProps = {
  tabs: ReactNode
  netIncome: number
  onNetIncome: (value: number) => void
}

export function ThaiPanel({ tabs, netIncome, onNetIncome }: TaxPanelProps) {
  const d = useDict()
  const format = useFormat()
  const t = d.tax
  const [dividend, setDividend] = useState(50_000)
  const [corporateRatePct, setCorporateRatePct] = useState(20)
  const [cost, setCost] = useState(300_000)
  const [proceeds, setProceeds] = useState(360_000)
  const [onExchange, setOnExchange] = useState(true)

  const sale = thaiSaleTax({ netIncome, cost, proceeds, onExchange })
  // A taxable gain is declared either way, so the dividend stacks on top of it.
  const income = netIncome + sale.taxableGain
  const result = dividendTaxCredit({
    netIncome: income,
    dividend,
    corporateRatePct,
  })
  // Under one baht either way is not a reason to do paperwork.
  const same = Math.abs(result.benefit) < 1
  const better = same ? t.results.same : result.benefit > 0 ? t.results.file : t.results.stop
  const money = (value: number) => format.money(value)
  const total = sale.tax + Math.min(result.withheld, result.taxIfFiled)

  return (
    <CalculatorShell
      formTitle={d.common.sections.assumptions}
      summary={{ label: t.results.totalThai, value: format.money(total) }}
      form={
        <>
          {tabs}
          <LabeledNumber
            id="net-income"
            text={t.fields.netIncome}
            value={netIncome}
            onChange={onNetIncome}
            prefix="฿"
          />
          <LabeledNumber
            id="dividend"
            text={t.fields.dividend}
            value={dividend}
            onChange={setDividend}
            prefix="฿"
          />
          <LabeledNumber
            id="corporate"
            text={t.fields.corporateRate}
            value={corporateRatePct}
            onChange={setCorporateRatePct}
            suffix="%"
            decimals={2}
            max={50}
          />
          <Field label={t.fields.venue.label} help={t.fields.venue.help}>
            <Segmented
              size="sm"
              value={onExchange}
              onChange={setOnExchange}
              aria-label={t.fields.venue.label}
              options={[
                { value: true, label: t.fields.venue.on },
                { value: false, label: t.fields.venue.off },
              ]}
            />
          </Field>
          <LabeledNumber
            id="cost"
            text={t.fields.cost}
            value={cost}
            onChange={setCost}
            prefix="฿"
          />
          <LabeledNumber
            id="proceeds"
            text={t.fields.proceeds}
            value={proceeds}
            onChange={setProceeds}
            prefix="฿"
          />
        </>
      }
    >
      <StatRow>
        <Stat
          highlight
          label={t.results.totalThai}
          value={format.money(total)}
          hint={total < 0 ? t.results.refund : t.results.totalThaiHint}
        />
        <Stat
          label={t.results.better}
          value={better}
          tone={same ? 'default' : 'positive'}
          hint={`${t.results.benefit} ${format.money(Math.abs(result.benefit))}`}
        />
        <Stat
          label={t.results.saleTax}
          value={format.money(sale.tax)}
          hint={onExchange ? t.results.saleExempt : t.results.saleTaxed}
        />
      </StatRow>
      <Panel>
        <h3 className="mb-4 text-sm font-semibold">{t.results.chart}</h3>
        <BarChart
          categories={[t.results.stop, t.results.short.file]}
          series={[
            {
              label: t.results.chart,
              color: 'var(--chart-1)',
              values: [result.withheld, result.taxIfFiled],
            },
          ]}
          formatValue={(value) => format.compact(value)}
          formatTooltip={(value) => format.money(value)}
          height={200}
        />
      </Panel>
      <TaxSteps
        steps={[
          {
            ...t.thaiSteps.withheld,
            sum: `${money(dividend)} x 10%`,
            value: format.money(result.withheld),
          },
          {
            ...t.thaiSteps.credit,
            sum: `${money(dividend)} x ${corporateRatePct} / ${100 - corporateRatePct}`,
            value: format.money(result.credit),
          },
          {
            ...t.thaiSteps.extraTax,
            sum: [
              `${money(income)} + ${money(dividend)} + ${money(result.credit)}`,
              money(income + result.grossedUp),
            ].join(' = '),
            value: format.money(result.extraTax),
          },
          {
            ...t.thaiSteps.ifFiled,
            highlight: true,
            sum: `${money(result.extraTax)} - ${money(result.credit)}`,
            value: format.money(result.taxIfFiled),
          },
          {
            ...t.thaiSteps.gain,
            sum: `${money(proceeds)} - ${money(cost)}`,
            value: format.signedMoney(sale.gain),
          },
          {
            highlight: true,
            label: t.thaiSteps.sale.label,
            detail: onExchange ? t.thaiSteps.sale.exempt : t.thaiSteps.sale.taxed,
            value: format.money(sale.tax),
          },
        ]}
      />
      <BracketTable income={income} />
      <TaxNotes notes={t.thaiNotes} />
      <TaxSources sources={THAI_SOURCES} />
    </CalculatorShell>
  )
}
