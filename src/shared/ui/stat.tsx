import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'

type StatProps = {
  label: ReactNode
  value: ReactNode
  hint?: ReactNode
  tone?: 'default' | 'positive' | 'negative'
  /** The answer the page exists to give. One per row. */
  highlight?: boolean
  className?: string
}

const toneClass = {
  default: 'text-foreground',
  positive: 'text-positive',
  negative: 'text-negative',
}

/** A single figure. No border of its own: the container draws the box. */
export function Stat({
  label,
  value,
  hint,
  tone = 'default',
  highlight,
  className,
}: StatProps) {
  return (
    <div className={cn('px-4 py-4 sm:px-5', highlight && 'bg-highlight-soft', className)}>
      <p
        className={cn(
          'text-[0.8125rem]',
          highlight ? 'text-foreground font-medium' : 'text-muted-foreground',
        )}
      >
        {label}
      </p>
      <p
        className={cn(
          // A long baht figure at 28px overflows a narrow phone, so it starts
          // a step down and only grows once there is room.
          'mt-1.5 text-2xl leading-tight font-semibold tracking-tight tabular-nums break-words sm:text-[1.75rem]',
          highlight && tone === 'default' ? 'text-highlight' : toneClass[tone],
        )}
      >
        {value}
      </p>
      {hint ? (
        <p className="text-muted-foreground mt-1.5 text-xs tabular-nums">{hint}</p>
      ) : null}
    </div>
  )
}

/** The headline numbers, side by side in one box divided by hairlines. */
export function StatRow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'border-border bg-card divide-border grid divide-y overflow-hidden rounded-lg border sm:grid-cols-3 sm:divide-x sm:divide-y-0',
        className,
      )}
    >
      {children}
    </div>
  )
}

/** Everything else, as a plain two column list rather than more boxes. */
export function StatList({ children, className }: { children: ReactNode; className?: string }) {
  return <dl className={cn('divide-border divide-y', className)}>{children}</dl>
}

export function StatListItem({
  label,
  value,
  hint,
  tone = 'default',
  highlight,
}: {
  label: ReactNode
  value: ReactNode
  hint?: ReactNode
  tone?: 'default' | 'positive' | 'negative'
  highlight?: boolean
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3 sm:gap-6">
      <dt
        className={cn(
          'text-sm',
          highlight ? 'text-foreground font-medium' : 'text-muted-foreground',
        )}
      >
        {label}
      </dt>
      <dd className="text-right">
        <span
          className={cn(
            'text-base font-medium tabular-nums',
            highlight && 'font-semibold',
            highlight && tone === 'default' ? 'text-highlight' : toneClass[tone],
          )}
        >
          {value}
        </span>
        {hint ? (
          <span className="text-muted-foreground ml-2 text-xs tabular-nums">{hint}</span>
        ) : null}
      </dd>
    </div>
  )
}
