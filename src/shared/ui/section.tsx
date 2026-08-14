import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'

type SectionProps = {
  title?: ReactNode
  description?: ReactNode
  actions?: ReactNode
  children: ReactNode
  className?: string
}

/** Heading, optional description, content. Separation comes from space. */
export function Section({ title, description, actions, children, className }: SectionProps) {
  return (
    <section className={cn('py-6', className)}>
      {title || actions ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div>
            {title ? <h2 className="text-sm font-semibold">{title}</h2> : null}
            {description ? (
              <p className="text-muted-foreground mt-1 max-w-2xl text-sm">{description}</p>
            ) : null}
          </div>
          {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  )
}

/** Bordered container for grouping form fields or a table. */
export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('border-border bg-card rounded-lg border p-5 sm:p-6', className)}>
      {children}
    </div>
  )
}
