import type { ProjectionForm as FormState } from '../model/use-projection-state'
import { useDict } from '@/shared/i18n'
import type { PaymentFrequency } from '@/shared/lib/finance'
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

type ProjectionFormProps = {
  form: FormState
  /** Takes a patch so several fields can change in one update. */
  onChange: (patch: Partial<FormState>) => void
}

export function ProjectionForm({ form, onChange }: ProjectionFormProps) {
  const d = useDict()
  const f = d.dividend.fields
  const yesNo = [
    { value: true, label: d.common.yes },
    { value: false, label: d.common.no },
  ]

  // The rate and the taxable flag always move together.
  const setTaxRate = (rate: number) => onChange({ taxRatePct: rate, taxable: rate > 0 })

  return (
    <>
      <Field label={f.principal.label} help={f.principal.help} htmlFor="principal">
        <NumberField
          id="principal"
          value={form.principal}
          onChange={(value) => onChange({ principal: value })}
          prefix="฿"
          max={1e12}
        />
      </Field>

      <Field label={f.contribution.label} help={f.contribution.help} htmlFor="contribution">
        <NumberField
          id="contribution"
          value={form.contribution}
          onChange={(value) => onChange({ contribution: value })}
          prefix="฿"
          max={1e12}
        />
      </Field>

      <Field label={f.yield.label} help={f.yield.help} htmlFor="yield">
        <NumberField
          id="yield"
          value={form.yieldPct}
          onChange={(value) => onChange({ yieldPct: value })}
          suffix="%"
          decimals={2}
          max={30}
        />
      </Field>

      <Field
        label={f.growth.label}
        sublabel={f.growth.sublabel}
        help={f.growth.help}
        htmlFor="growth"
      >
        <NumberField
          id="growth"
          value={form.growthPct}
          onChange={(value) => onChange({ growthPct: value })}
          suffix="%"
          decimals={2}
          max={20}
        />
      </Field>

      <Field label={f.years.label} help={f.years.help} htmlFor="years">
        <NumberField
          id="years"
          value={form.years}
          onChange={(value) => onChange({ years: Math.round(value) })}
          suffix={d.common.units.years}
          min={1}
          max={60}
        />
      </Field>

      <Field label={f.frequency.label} help={f.frequency.help}>
        <Select
          value={String(form.frequency)}
          onValueChange={(value) =>
            onChange({ frequency: Number.parseInt(value, 10) as PaymentFrequency })
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1">{f.frequency.yearly}</SelectItem>
            <SelectItem value="2">{f.frequency.semiannual}</SelectItem>
            <SelectItem value="4">{f.frequency.quarterly}</SelectItem>
            <SelectItem value="12">{f.frequency.monthly}</SelectItem>
          </SelectContent>
        </Select>
      </Field>

      <Field label={f.drip.label} help={f.drip.help}>
        <Segmented
          value={form.drip}
          onChange={(value) => onChange({ drip: value })}
          options={yesNo}
          aria-label={f.drip.label}
        />
      </Field>

      <Field label={f.taxRate.label} help={f.taxRate.help} htmlFor="tax-rate">
        <div className="flex flex-col gap-2">
          <Segmented
            size="sm"
            value={form.taxable ? form.taxRatePct : 0}
            onChange={setTaxRate}
            options={[
              { value: 10, label: f.taxRate.presets.th },
              { value: 15, label: f.taxRate.presets.us },
              { value: 0, label: f.taxRate.presets.none },
            ]}
            aria-label={f.taxRate.presets.label}
          />
          <NumberField
            id="tax-rate"
            value={form.taxable ? form.taxRatePct : 0}
            onChange={setTaxRate}
            suffix="%"
            decimals={2}
            max={50}
          />
        </div>
      </Field>
    </>
  )
}
