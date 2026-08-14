import { useEffect, useState } from 'react'
import { newHoldingId, type Holding, type PayFrequency } from '@/entities/holding'
import { useDict } from '@/shared/i18n'
import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog'
import { Field } from '@/shared/ui/field'
import { NumberField } from '@/shared/ui/number-field'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select'
import { Segmented } from '@/shared/ui/segmented'
import { TextField } from '@/shared/ui/text-field'

type HoldingFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Null means a new position. */
  holding: Holding | null
  onSave: (holding: Holding) => void
}

const EMPTY: Omit<Holding, 'id'> = {
  symbol: '',
  name: '',
  shares: 0,
  costPerShare: 0,
  price: 0,
  dividendPerShare: 0,
  frequency: 2,
  firstPayMonth: 3,
}

export function HoldingFormDialog({
  open,
  onOpenChange,
  holding,
  onSave,
}: HoldingFormDialogProps) {
  const d = useDict()
  const [draft, setDraft] = useState<Omit<Holding, 'id'>>(EMPTY)

  // Reload the draft whenever the dialog opens on a different position.
  useEffect(() => {
    if (!open) return
    setDraft(holding ? { ...holding } : EMPTY)
  }, [open, holding])

  const set = <K extends keyof typeof draft>(key: K, value: (typeof draft)[K]) =>
    setDraft((current) => ({ ...current, [key]: value }))

  const valid = draft.symbol.trim().length > 0 && draft.shares > 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {holding ? d.portfolio.form.editTitle : d.portfolio.form.addTitle}
          </DialogTitle>
          <DialogDescription>{d.portfolio.form.description}</DialogDescription>
        </DialogHeader>

        <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
          <Field label={d.portfolio.form.symbol} htmlFor="h-symbol">
            <TextField
              id="h-symbol"
              ticker
              value={draft.symbol}
              maxLength={12}
              onChange={(event) => set('symbol', event.target.value)}
            />
          </Field>

          <Field label={d.portfolio.form.name} htmlFor="h-name">
            <TextField
              id="h-name"
              value={draft.name}
              placeholder={d.portfolio.form.namePlaceholder}
              onChange={(event) => set('name', event.target.value)}
            />
          </Field>

          <Field label={d.portfolio.form.shares} htmlFor="h-shares">
            <NumberField
              id="h-shares"
              value={draft.shares}
              onChange={(value) => set('shares', value)}
              suffix={d.common.units.shares}
            />
          </Field>

          <Field label={d.portfolio.form.cost} htmlFor="h-cost">
            <NumberField
              id="h-cost"
              value={draft.costPerShare}
              onChange={(value) => set('costPerShare', value)}
              prefix="฿"
              decimals={2}
            />
          </Field>

          <Field label={d.portfolio.form.price} htmlFor="h-price">
            <NumberField
              id="h-price"
              value={draft.price}
              onChange={(value) => set('price', value)}
              prefix="฿"
              decimals={2}
            />
          </Field>

          <Field label={d.portfolio.form.dps} htmlFor="h-dps">
            <NumberField
              id="h-dps"
              value={draft.dividendPerShare}
              onChange={(value) => set('dividendPerShare', value)}
              prefix="฿"
              decimals={2}
            />
          </Field>

          <Field label={d.portfolio.form.frequency}>
            <Segmented
              size="sm"
              value={draft.frequency}
              onChange={(value) => set('frequency', value as PayFrequency)}
              options={[
                { value: 1, label: d.dividend.fields.frequency.yearly },
                { value: 2, label: d.dividend.fields.frequency.semiannual },
                { value: 4, label: d.dividend.fields.frequency.quarterly },
                { value: 12, label: d.dividend.fields.frequency.monthly },
              ]}
            />
          </Field>

          <Field label={d.portfolio.form.firstMonth}>
            <Select
              value={String(draft.firstPayMonth)}
              onValueChange={(value) => set('firstPayMonth', Number.parseInt(value, 10))}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {d.common.monthsShort.map((month, index) => (
                  <SelectItem key={month} value={String(index)}>
                    {month}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>

        {!valid ? (
          <p className="text-muted-foreground text-xs">{d.portfolio.form.required}</p>
        ) : null}

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            {d.common.actions.cancel}
          </Button>
          <Button
            disabled={!valid}
            onClick={() => {
              onSave({
                ...draft,
                symbol: draft.symbol.trim().toUpperCase(),
                id: holding?.id ?? newHoldingId(),
              })
              onOpenChange(false)
            }}
          >
            {d.common.actions.save}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
