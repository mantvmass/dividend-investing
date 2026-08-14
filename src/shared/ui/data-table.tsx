import type { ReactNode, ThHTMLAttributes, TdHTMLAttributes } from 'react'
import { cn } from '@/shared/lib/utils'

/** Bordered, rounded, and horizontally scrollable when it has to be. */
export function DataTable({
  children,
  dense,
  className,
}: {
  children: ReactNode
  /** Few enough columns to fit any screen, so skip the minimum width. */
  dense?: boolean
  className?: string
}) {
  return (
    // `overscroll-x-contain` matters on a phone: without it, swiping a wide
    // table past its last column hands the gesture to the browser and
    // navigates back out of the page.
    <div
      className={cn(
        'border-border overflow-x-auto overscroll-x-contain rounded-lg border',
        className,
      )}
    >
      <table className={cn('w-full border-collapse text-sm', !dense && 'min-w-[52rem]')}>
        {children}
      </table>
    </div>
  )
}

export function TableHead({ children }: { children: ReactNode }) {
  return (
    <thead className="bg-muted/60">
      <tr>{children}</tr>
    </thead>
  )
}

type ThProps = ThHTMLAttributes<HTMLTableCellElement> & { numeric?: boolean }

export function Th({ children, numeric, className, ...props }: ThProps) {
  return (
    <th
      scope="col"
      className={cn(
        'text-muted-foreground border-border border-b px-3 py-2.5 text-xs font-medium whitespace-nowrap',
        numeric ? 'text-right' : 'text-left',
        className,
      )}
      {...props}
    >
      {children}
    </th>
  )
}

type TdProps = TdHTMLAttributes<HTMLTableCellElement> & {
  numeric?: boolean
  muted?: boolean
}

export function Td({ children, numeric, muted, className, ...props }: TdProps) {
  return (
    <td
      className={cn(
        'border-border border-b px-3 py-2.5 whitespace-nowrap',
        // Figures carry the weight here: same width per digit, full contrast.
        numeric && 'text-right font-medium tabular-nums',
        muted && 'text-muted-foreground font-normal',
        className,
      )}
      {...props}
    >
      {children}
    </td>
  )
}

export function Tr({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <tr
      className={cn(
        'even:bg-muted/25 hover:bg-muted/50 transition-colors last:[&>td]:border-b-0',
        className,
      )}
    >
      {children}
    </tr>
  )
}
