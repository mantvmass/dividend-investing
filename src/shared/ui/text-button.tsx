import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'

type TextButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: ReactNode
}

/** Quiet inline action. */
export function TextButton({ icon, children, className, ...props }: TextButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        'text-muted-foreground hover:text-foreground flex cursor-pointer items-center gap-1.5 text-sm transition-colors disabled:cursor-default disabled:opacity-40',
        className,
      )}
      {...props}
    >
      {icon}
      {children}
    </button>
  )
}
