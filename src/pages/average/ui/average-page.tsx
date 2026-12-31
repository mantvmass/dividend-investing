import { useRef, useState, type ReactNode } from 'react'
import { LuPlus, LuTrash2 } from 'react-icons/lu'
import { useDict } from '@/shared/i18n'
import { averageCost, sharesForAverage } from '@/shared/lib/finance'
import { useDocumentTitle } from '@/shared/lib/use-document-title'
import { useFormat } from '@/shared/lib/use-format'
import { BarChart } from '@/shared/ui/bar-chart'
import { Button } from '@/shared/ui/button'
import { CalculatorShell } from '@/shared/ui/calculator-shell'
import { LabeledNumber } from '@/shared/ui/labeled-number'
import { Note } from '@/shared/ui/note'
import { PageHeader } from '@/shared/ui/page-header'
import { Panel } from '@/shared/ui/section'
import { Segmented } from '@/shared/ui/segmented'
import { Stat, StatRow } from '@/shared/ui/stat'

type Mode = 'lots' | 'target'

export function AveragePage() {
  const d = useDict()
  const t = d.average
  useDocumentTitle(t.title)
  const [mode, setMode] = useState<Mode>('lots')

  const tabs = (
    <Segmented
      size="sm"
      value={mode}
      onChange={setMode}
      options={[
        { value: 'lots', label: t.tabs.lots },
        { value: 'target', label: t.tabs.target },
      ]}
    />
  )

  return (
    <>
      <PageHeader title={t.title} description={t.subtitle} />
      {mode === 'lots' ? <LotsPanel tabs={tabs} /> : <TargetPanel tabs={tabs} />}
    </>
  )
}

function LotsPanel({ tabs }: { tabs: ReactNode }) {
  const d = useDict()
  const format = useFormat()
  const t = d.average
  const nextId = useRef(3)
  const [lots, setLots] = useState([
    { id: 1, price: 10, shares: 1000 },
    { id: 2, price: 8, shares: 1500 },
  ])
  const [marketPrice, setMarketPrice] = useState(9)

  const patch = (id: number, change: { price?: number; shares?: number }) =>
    setLots((current) => current.map((lot) => (lot.id === id ? { ...lot, ...change } : lot)))

  const total = averageCost(lots)
  const gain = total.shares * marketPrice - total.cost
  const average = total.average === null ? '-' : format.money(total.average, 2)

  return (
    <CalculatorShell
      formTitle={d.common.sections.assumptions}
      summary={{ label: t.results.average, value: average }}
      form={
        <>
          {tabs}
          {lots.map((lot, index) => (
            <fieldset key={lot.id} className="border-border rounded-md border p-3">
              <legend className="px-1 text-sm font-medium">
                {t.lot} {index + 1}
              </legend>
              <div className="grid grid-cols-[1fr_1fr_auto] items-end gap-2">
                <LabeledNumber
                  id={`price-${lot.id}`}
                  text={{ label: t.fields.price }}
                  value={lot.price}
                  onChange={(price) => patch(lot.id, { price })}
                  decimals={2}
                />
                <LabeledNumber
                  id={`shares-${lot.id}`}
                  text={{ label: t.fields.shares }}
                  value={lot.shares}
                  onChange={(shares) => patch(lot.id, { shares })}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={lots.length === 1}
                  aria-label={`${t.removeLot} ${index + 1}`}
                  onClick={() => setLots((current) => current.filter((item) => item.id !== lot.id))}
                >
                  <LuTrash2 aria-hidden />
                </Button>
              </div>
            </fieldset>
          ))}
          <Button
            variant="outline"
            onClick={() =>
              setLots((current) => [
                ...current,
                { id: nextId.current++, price: marketPrice, shares: 1000 },
              ])
            }
          >
            <LuPlus aria-hidden />
            {t.addLot}
          </Button>
          <LabeledNumber
            id="market-price"
            text={t.fields.marketPrice}
            value={marketPrice}
            onChange={setMarketPrice}
            prefix="฿"
            decimals={2}
          />
        </>
      }
    >
      <StatRow>
        <Stat highlight label={t.results.average} value={average} />
        <Stat
          label={t.results.totalCost}
          value={format.money(total.cost)}
          hint={`${t.results.totalShares} ${format.number(total.shares)}`}
        />
        <Stat
          label={t.results.gain}
          value={format.signedMoney(gain)}
          tone={gain >= 0 ? 'positive' : 'negative'}
          hint={total.cost > 0 ? format.percent((gain / total.cost) * 100) : undefined}
        />
      </StatRow>
      <Panel>
        <h3 className="mb-4 text-sm font-semibold">{t.results.chart}</h3>
        <BarChart
          categories={lots.map((_, index) => `${t.lot} ${index + 1}`)}
          series={[
            {
              label: t.fields.price,
              color: 'var(--chart-2)',
              values: lots.map((lot) => lot.price),
            },
            {
              label: t.results.average,
              color: 'var(--chart-1)',
              values: lots.map((_, index) => averageCost(lots.slice(0, index + 1)).average ?? 0),
            },
          ]}
          formatValue={(value) => format.number(value, value < 10 ? 1 : 0)}
          formatTooltip={(value) => format.money(value, 2)}
        />
      </Panel>
      <Note>{t.note}</Note>
    </CalculatorShell>
  )
}

function TargetPanel({ tabs }: { tabs: ReactNode }) {
  const d = useDict()
  const format = useFormat()
  const t = d.average
  const [shares, setShares] = useState(1000)
  const [average, setAverage] = useState(10)
  const [price, setPrice] = useState(8)
  const [target, setTarget] = useState(9)

  const exact = sharesForAverage({ shares, average, price, target })
  // Whole shares: rounding down would leave the average short of the target.
  const needed = exact === null ? null : Math.ceil(exact - 1e-9)
  const after =
    needed === null
      ? null
      : averageCost([
          { price: average, shares },
          { price, shares: needed },
        ])
  const answer = needed === null ? '-' : `${format.number(needed)} ${d.common.units.shares}`

  return (
    <CalculatorShell
      formTitle={d.common.sections.assumptions}
      summary={{ label: t.results.sharesNeeded, value: answer }}
      form={
        <>
          {tabs}
          <LabeledNumber
            id="held-shares"
            text={t.fields.heldShares}
            value={shares}
            onChange={setShares}
          />
          <LabeledNumber
            id="held-average"
            text={t.fields.heldAverage}
            value={average}
            onChange={setAverage}
            prefix="฿"
            decimals={2}
          />
          <LabeledNumber
            id="buy-price"
            text={t.fields.buyPrice}
            value={price}
            onChange={setPrice}
            prefix="฿"
            decimals={2}
          />
          <LabeledNumber
            id="target-average"
            text={t.fields.target}
            value={target}
            onChange={setTarget}
            prefix="฿"
            decimals={2}
          />
        </>
      }
    >
      <StatRow>
        <Stat
          highlight
          label={t.results.sharesNeeded}
          value={answer}
          tone={needed === null ? 'negative' : 'default'}
          hint={needed === null ? t.results.impossible : undefined}
        />
        <Stat
          label={t.results.moneyNeeded}
          value={needed === null ? '-' : format.money(needed * price)}
        />
        <Stat
          label={t.results.average}
          value={after?.average == null ? '-' : format.money(after.average, 2)}
          hint={
            after === null
              ? undefined
              : `${t.results.totalShares} ${format.number(after.shares)}`
          }
        />
      </StatRow>
      <Note>{t.note}</Note>
    </CalculatorShell>
  )
}
