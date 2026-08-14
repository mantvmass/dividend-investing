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
        'border-input bg-background focus:border-ring focus:ring-ring/25 placeholder:text-muted-foreground h-9 w-full rounded-md border px-3 text-sm outline-none transition-[color,box-shadow] focus:ring-[3px]',
        ticker && 'font-medium tracking-wide uppercase',
        className,
      )}
      {...props}
    />
  )
}
