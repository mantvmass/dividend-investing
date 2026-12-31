import { useEffect, useRef, useState, type ReactNode } from 'react'
import { LuArrowDown } from 'react-icons/lu'
import { useDict } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'

type CalculatorShellProps = {
  /** Heading above the input column. */
  formTitle: ReactNode
  /** Input fields, stacked in one column. */
  form: ReactNode
  /** The one answer worth keeping in view while typing on a phone. */
  summary?: { label: string; value: string }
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
  summary,
  children,
  className,
}: CalculatorShellProps) {
  const d = useDict()
  const results = useRef<HTMLDivElement>(null)
  const [resultsHidden, setResultsHidden] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setResultsHidden(!entry.isIntersecting), {
      // The bottom bar covers this much, so results behind it are not visible.
      rootMargin: '0px 0px -112px 0px',
    })
    observer.observe(results.current!)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      className={cn(
        'grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-8',
        className,
      )}
    >
      {/*
       * Below lg the two columns become one, and the form comes first: on a
       * phone the assumptions are what you scroll through and change, and the
       * results follow underneath. Sticky is dropped there, since a pinned
       * form would eat most of the screen.
       */}
      <aside className="border-border bg-card relative z-0 rounded-lg border lg:sticky lg:top-20 lg:max-h-[calc(100svh-6rem)] lg:overflow-y-auto">
        <h2 className="border-border bg-card z-10 border-b px-4 py-3 text-sm font-semibold sm:px-5 lg:sticky lg:top-0">
          {formTitle}
        </h2>
        <div className="flex flex-col gap-5 px-4 py-5 sm:px-5">{form}</div>
      </aside>

      <div
        ref={results}
        className="flex min-w-0 scroll-mt-20 flex-col gap-6 lg:gap-8"
      >
        {children}
      </div>

      {summary && resultsHidden ? (
        <button
          type="button"
          onClick={() => results.current?.scrollIntoView({ behavior: 'smooth' })}
          className="border-border bg-card fixed inset-x-0 bottom-14 z-30 flex cursor-pointer items-center gap-3 border-t px-4 py-2 text-left lg:hidden"
        >
          <span className="min-w-0 flex-1">
            <span className="text-muted-foreground block truncate text-xs">{summary.label}</span>
            <span className="block truncate text-base font-semibold tabular-nums">
              {summary.value}
            </span>
          </span>
          <span className="text-muted-foreground flex shrink-0 items-center gap-1 text-xs">
            {d.common.seeResults}
            <LuArrowDown className="size-3.5" aria-hidden />
          </span>
        </button>
      ) : null}
    </div>
  )
}
