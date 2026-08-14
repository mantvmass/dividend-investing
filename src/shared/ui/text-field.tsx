import type { InputHTMLAttributes } from 'react'
import { cn } from '@/shared/lib/utils'

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  /** Ticker style: uppercase and slightly tracked. */
  ticker?: boolean
}

export function TextField({ ticker, className, ...props }: TextFieldProps) {
  return (
    <input
      type="text"
      autoComplete="off"
      className={cn(
        // Taller and at 16px on a phone: smaller text makes iOS Safari zoom
        // the page as soon as the field takes focus.
        'border-input bg-background focus:border-ring focus:ring-ring/25 placeholder:text-muted-foreground h-10 w-full rounded-md border px-3 text-base outline-none transition-[color,box-shadow] focus:ring-[3px] sm:h-9 sm:text-sm',
        ticker && 'font-medium tracking-wide uppercase',
        className,
      )}
      {...props}
    />
  )
}
