import { useState } from 'react'
import { US_SOURCES } from '../model/sources'
import { BracketTable, TaxNotes, TaxSources, TaxSteps } from './tax-reference'
import type { TaxPanelProps } from './thai-panel'
import { useDict } from '@/shared/i18n'
import { grossFromNet, usStockTax } from '@/shared/lib/finance'
import { useFormat } from '@/shared/lib/use-format'
import { BarChart } from '@/shared/ui/bar-chart'
import { CalculatorShell } from '@/shared/ui/calculator-shell'
import { Field } from '@/shared/ui/field'
import { LabeledNumber } from '@/shared/ui/labeled-number'
import { Panel } from '@/shared/ui/section'
import { Segmented } from '@/shared/ui/segmented'
import { Stat, StatRow } from '@/shared/ui/stat'

export function UsPanel({ tabs, netIncome, onNetIncome }: TaxPanelProps) {
  const d = useDict()
  const format = useFormat()
  const t = d.tax
  const [dividendUsd, setDividendUsd] = useState(1_000)
  // Kept as the gap to net income, so changing one field moves the other along.
  const [deductions, setDeductions] = useState<number | null>(null)
  const grossIncome = grossFromNet(netIncome, deductions)
  const [hasW8ben, setHasW8ben] = useState(true)
  const [shares, setShares] = useState(50)
  const [buyUsd, setBuyUsd] = useState(150)
  const [sellUsd, setSellUsd] = useState(200)
  const [remitFx, setRemitFx] = useState(33)
  const [thaiResident, setThaiResident] = useState(true)
  const [remittedPct, setRemittedPct] = useState(100)

  const result = usStockTax({
    netIncome,
    grossIncome,
    dividendUsd,
    hasW8ben,
    shares,
    buyUsd,
    sellUsd,
    remitFx,
    thaiResident,
    remittedPct,
  })
  const usd = (value: number) =>
    `${value < 0 ? '-' : ''}$${format.number(Math.abs(value), 2)}`
  const money = (value: number) => format.money(value)
  const taxableGain = Math.max(0, result.gainThb)
  const yesNo = [
    { value: true, label: d.common.yes },
    { value: false, label: d.common.no },
  ]

  return (
    <CalculatorShell
      formTitle={d.common.sections.assumptions}
      summary={{ label: t.results.totalTax, value: format.money(result.totalTax) }}
      form={
        <>
          {tabs}
          <LabeledNumber
            id="us-net-income"
            text={t.fields.netIncome}
            value={netIncome}
            onChange={onNetIncome}
            prefix="฿"
          />
          <LabeledNumber
            id="us-gross-income"
            text={t.fields.grossIncome}
            value={grossIncome}
            onChange={(gross) => setDeductions(Math.max(0, gross - netIncome))}
            prefix="฿"
          />
          <LabeledNumber
            id="us-dividend"
            text={t.fields.usDividend}
            value={dividendUsd}
            onChange={setDividendUsd}
            prefix="$"
            decimals={2}
          />
          <Field label={t.fields.w8ben.label} help={t.fields.w8ben.help}>
            <Segmented
              size="sm"
              value={hasW8ben}
              onChange={setHasW8ben}
              options={yesNo}
              aria-label={t.fields.w8ben.label}
            />
          </Field>
          <LabeledNumber
            id="us-shares"
            text={t.fields.shares}
            value={shares}
            onChange={setShares}
            decimals={2}
          />
          <div className="grid grid-cols-2 gap-3">
            <LabeledNumber
              id="buy-usd"
              text={t.fields.buyUsd}
              value={buyUsd}
              onChange={setBuyUsd}
              prefix="$"
              decimals={2}
            />
            <LabeledNumber
              id="sell-usd"
              text={t.fields.sellUsd}
              value={sellUsd}
              onChange={setSellUsd}
              prefix="$"
              decimals={2}
            />
          </div>
          <Field label={t.fields.resident.label} help={t.fields.resident.help}>
            <Segmented
              size="sm"
              value={thaiResident}
              onChange={setThaiResident}
              options={yesNo}
              aria-label={t.fields.resident.label}
            />
          </Field>
          <LabeledNumber
            id="remit-fx"
            text={t.fields.remitFx}
            value={remitFx}
            onChange={setRemitFx}
            prefix="฿"
            decimals={2}
          />
          <LabeledNumber
            id="remitted"
            text={t.fields.remitted}
            value={remittedPct}
            onChange={setRemittedPct}
            suffix="%"
            max={100}
          />
        </>
      }
    >
      <StatRow>
        <Stat
          label={t.results.usTax}
          value={format.money(result.usTaxThb)}
          hint={`${usd(result.usTaxUsd)} (${result.usRatePct}%)`}
        />
        <Stat
          highlight
          label={t.results.thaiTax}
          value={format.money(result.thaiTax)}
          hint={result.thaiIncome > 0 ? t.results.thaiTaxHint : t.results.thaiTaxNone}
        />
        <Stat
          label={t.results.net}
          value={format.money(result.net)}
          tone={result.net >= 0 ? 'positive' : 'negative'}
          hint={`${t.results.totalTax} ${format.money(result.totalTax)}`}
        />
      </StatRow>
      <Panel>
        <h3 className="mb-4 text-sm font-semibold">{t.results.usChart}</h3>
        <BarChart
          showAllLabels
          categories={[
            t.results.dividends,
            t.results.short.gains,
            t.results.short.usTax,
            t.results.short.thaiTax,
            t.results.short.net,
          ]}
          series={[
            {
              label: t.results.usChart,
              color: 'var(--chart-1)',
              values: [
                result.dividendThb,
                result.gainThb,
                -result.usTaxThb,
                -result.thaiTax,
                result.net,
              ],
            },
          ]}
          formatValue={(value) => format.compact(value)}
          formatTooltip={(value) => format.money(value)}
        />
      </Panel>
      <TaxSteps
        steps={[
          {
            highlight: true,
            label: t.usSteps.withholding.label,
            detail: hasW8ben ? t.usSteps.withholding.treaty : t.usSteps.withholding.full,
            sum: `${usd(dividendUsd)} x ${result.usRatePct}%`,
            value: usd(result.usTaxUsd),
          },
          { ...t.usSteps.usGain, value: usd(0) },
          {
            ...t.usSteps.thaiGain,
            sum: `${format.number(shares, 2)} x ($${sellUsd} - $${buyUsd}) x ${remitFx}`,
            value: format.signedMoney(result.gainThb),
          },
          {
            ...t.usSteps.remitted,
            sum: thaiResident
              ? `(${money(result.dividendThb)} + ${money(taxableGain)}) x ${remittedPct}%`
              : t.results.thaiTaxNone,
            value: format.money(result.thaiIncome),
          },
          {
            ...t.usSteps.thaiTax,
            sum: [
              `${money(netIncome)} + ${money(result.thaiIncome)}`,
              money(netIncome + result.thaiIncome),
            ].join(' = '),
            value: format.money(result.thaiTaxBeforeCredit),
          },
          {
            ...t.usSteps.credit,
            sum: `min(${money(result.creditable)}, ${money(result.creditCap)})`,
            value: format.money(result.credit),
          },
          {
            ...t.usSteps.due, highlight: true,
            sum: `${money(result.thaiTaxBeforeCredit)} - ${money(result.credit)}`,
            value: format.money(result.thaiTax),
          },
        ]}
      />
      <BracketTable income={netIncome + result.thaiIncome} />
      <TaxNotes notes={t.usNotes} />
      <TaxSources sources={US_SOURCES} />
    </CalculatorShell>
  )
}
