import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'

type CalculatorShellProps = {
  /** Heading above the input column. */
  formTitle: ReactNode
  /** Input fields, stacked in one column. */
  form: ReactNode
  /** Results, charts and tables. */
  children: ReactNode
  className?: string
}

/**
 * Inputs on the left, results on the right. Keeping the form to one narrow
 * column is what stops a nine field calculator from reading as a wall.
 */
export function CalculatorShell({
  formTitle,
  form,
  children,
  className,
}: CalculatorShellProps) {
  return (
    <div className={cn('grid items-start gap-8 lg:grid-cols-[19rem_minmax(0,1fr)]', className)}>
      <aside className="border-border bg-card relative z-0 rounded-lg border lg:sticky lg:top-20 lg:max-h-[calc(100svh-6rem)] lg:overflow-y-auto">
        <h2 className="border-border bg-card sticky top-0 border-b px-5 py-3 text-sm font-semibold">
          {formTitle}
        </h2>
        <div className="flex flex-col gap-5 px-5 py-5">{form}</div>
      </aside>

      <div className="flex flex-col gap-8">{children}</div>
    </div>
  )
}
