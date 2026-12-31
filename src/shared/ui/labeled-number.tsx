import type { ComponentProps } from 'react'
import { Field } from './field'
import { NumberField } from './number-field'

type LabeledNumberProps = Omit<ComponentProps<typeof NumberField>, 'id'> & {
  id: string
  text: { label: string; help?: string }
}

/** A number input with its label and explanation, the way every form uses it. */
export function LabeledNumber({ id, text, ...props }: LabeledNumberProps) {
  return (
    <Field label={text.label} help={text.help} htmlFor={id}>
      <NumberField id={id} {...props} />
    </Field>
  )
}
