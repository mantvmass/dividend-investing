import { useState, type ReactNode } from 'react'
import { useDict } from '@/shared/i18n'
import { positionSize, tradeResult } from '@/shared/lib/finance'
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

type Mode = 'profit' | 'size'

/** Sell prices drawn on the chart, as a share of the buy price. */
const PRICE_STEPS = Array.from({ length: 21 }, (_, index) => 0.8 + index * 0.02)

export function TradePage() {
  const t = useDict().trade
  useDocumentTitle(t.title)
  const [mode, setMode] = useState<Mode>('profit')

  const tabs = (
    <Segmented
      size="sm"
      value={mode}
      onChange={setMode}
      options={[
        { value: 'profit', label: t.tabs.profit },
        { value: 'size', label: t.tabs.size },
      ]}
    />
  )

  return (
    <>
      <PageHeader title={t.title} description={t.subtitle} />
      {mode === 'profit' ? <ProfitPanel tabs={tabs} /> : <SizePanel tabs={tabs} />}
    </>
  )
}

function ProfitPanel({ tabs }: { tabs: ReactNode }) {
  const d = useDict()
  const format = useFormat()
  const t = d.trade
  const [buyPrice, setBuyPrice] = useState(32)
  const [sellPrice, setSellPrice] = useState(35)
  const [shares, setShares] = useState(1000)
  const [commissionPct, setCommissionPct] = useState(0.157)
  const [minCommission, setMinCommission] = useState(0)
  const [vatPct, setVatPct] = useState(7)
  const [dividends, setDividends] = useState(0)

  const input = { buyPrice, sellPrice, shares, commissionPct, minCommission, vatPct, dividends }
  const result = tradeResult(input)
  const profit = format.signedMoney(result.netProfit)
  const prices = PRICE_STEPS.map((step) => buyPrice * step)

  return (
    <CalculatorShell
      formTitle={d.common.sections.assumptions}
      summary={{ label: t.results.netProfit, value: profit }}
      form={
        <>
          {tabs}
          <LabeledNumber
            id="buy"
            text={t.fields.buyPrice}
            value={buyPrice}
            onChange={setBuyPrice}
            prefix="฿"
            decimals={2}
          />
          <LabeledNumber
            id="sell"
            text={t.fields.sellPrice}
            value={sellPrice}
            onChange={setSellPrice}
            prefix="฿"
            decimals={2}
          />
          <LabeledNumber id="shares" text={t.fields.shares} value={shares} onChange={setShares} />
          <LabeledNumber
            id="dividends"
            text={t.fields.dividends}
            value={dividends}
            onChange={setDividends}
            prefix="฿"
          />
          <LabeledNumber
            id="commission"
            text={t.fields.commission}
            value={commissionPct}
            onChange={setCommissionPct}
            suffix="%"
            decimals={3}
            max={10}
          />
          <LabeledNumber
            id="min-commission"
            text={t.fields.minCommission}
            value={minCommission}
            onChange={setMinCommission}
            prefix="฿"
          />
          <LabeledNumber
            id="vat"
            text={t.fields.vat}
            value={vatPct}
            onChange={setVatPct}
            suffix="%"
            decimals={2}
            max={30}
          />
        </>
      }
    >
      <StatRow>
        <Stat
          highlight
          label={t.results.netProfit}
          value={profit}
          tone={result.netProfit >= 0 ? 'positive' : 'negative'}
        />
        <Stat
          label={t.results.returnPct}
          value={result.returnPct === null ? '-' : format.percent(result.returnPct)}
        />
        <Stat
          label={t.results.breakEven}
          value={result.breakEvenPrice === null ? '-' : format.money(result.breakEvenPrice, 2)}
          hint={t.results.breakEvenHint}
        />
      </StatRow>
      <Panel>
        <h3 className="mb-4 text-sm font-semibold">{t.results.chart}</h3>
        <AreaChart
          categories={prices}
          formatCategory={(price) => format.money(price, 2)}
          formatValue={(value) => format.compact(value)}
          formatTooltip={(value) => format.signedMoney(value)}
          reference={{ value: 0, label: t.results.evenLine }}
          series={[
            {
              key: 'profit',
              label: t.results.netProfit,
              color: 'var(--chart-1)',
              area: true,
              values: prices.map((price) => tradeResult({ ...input, sellPrice: price }).netProfit),
            },
          ]}
        />
      </Panel>
      <StatList className="max-w-md">
        <StatListItem label={t.results.invested} value={format.money(result.invested, 2)} />
        <StatListItem label={t.results.proceeds} value={format.money(result.proceeds, 2)} />
        <StatListItem
          label={t.results.fees}
          value={format.money(result.buyFee + result.sellFee, 2)}
        />
      </StatList>
    </CalculatorShell>
  )
}

function SizePanel({ tabs }: { tabs: ReactNode }) {
  const d = useDict()
  const format = useFormat()
  const t = d.trade
  const [capital, setCapital] = useState(500_000)
  const [riskPct, setRiskPct] = useState(1)
  const [entry, setEntry] = useState(32)
  const [stop, setStop] = useState(30)
  const [target, setTarget] = useState(38)
  const [lot, setLot] = useState(100)

  const size = positionSize({ capital, riskPct, entry, stop, target, lot })
  const answer = size === null ? '-' : `${format.number(size.shares)} ${d.common.units.shares}`

  return (
    <CalculatorShell
      formTitle={d.common.sections.assumptions}
      summary={{ label: t.results.sizeShares, value: answer }}
      form={
        <>
          {tabs}
          <LabeledNumber
            id="capital"
            text={t.fields.capital}
            value={capital}
            onChange={setCapital}
            prefix="฿"
          />
          <LabeledNumber
            id="risk"
            text={t.fields.risk}
            value={riskPct}
            onChange={setRiskPct}
            suffix="%"
            decimals={2}
            max={100}
          />
          <LabeledNumber
            id="entry"
            text={t.fields.entry}
            value={entry}
            onChange={setEntry}
            prefix="฿"
            decimals={2}
          />
          <LabeledNumber
            id="stop"
            text={t.fields.stop}
            value={stop}
            onChange={setStop}
            prefix="฿"
            decimals={2}
          />
          <LabeledNumber
            id="target"
            text={t.fields.target}
            value={target}
            onChange={setTarget}
            prefix="฿"
            decimals={2}
          />
          <LabeledNumber
            id="lot"
            text={t.fields.lot}
            value={lot}
            onChange={(value) => setLot(Math.max(1, Math.round(value)))}
            suffix={d.common.units.shares}
            min={1}
          />
        </>
      }
    >
      <StatRow>
        <Stat
          highlight
          label={t.results.sizeShares}
          value={answer}
          tone={size === null ? 'negative' : 'default'}
          hint={
            size === null
              ? t.results.invalidStop
              : size.cappedByCapital
                ? t.results.capped
                : undefined
          }
        />
        <Stat
          label={t.results.sizeValue}
          value={size === null ? '-' : format.money(size.value)}
          hint={size === null ? undefined : `${t.results.weight} ${format.percent(size.weightPct, 1)}`}
        />
        <Stat
          label={t.results.maxLoss}
          value={size === null ? '-' : format.money(size.maxLoss)}
          tone="negative"
        />
      </StatRow>
      <StatList className="max-w-md">
        <StatListItem
          highlight
          label={t.results.rewardRisk}
          value={size?.rewardRisk == null ? '-' : format.money(size.rewardRisk, 2)}
        />
      </StatList>
      <Note>{t.sizeNote}</Note>
    </CalculatorShell>
  )
}
