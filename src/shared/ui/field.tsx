import type { ReactNode } from 'react'
import { LuInfo } from 'react-icons/lu'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip'
import { cn } from '@/shared/lib/utils'

type FieldProps = {
  label: ReactNode
  help?: ReactNode
  sublabel?: ReactNode
  htmlFor?: string
  children: ReactNode
  className?: string
}

export function Field({ label, help, sublabel, htmlFor, children, className }: FieldProps) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex flex-col gap-1">
        <label htmlFor={htmlFor} className="flex items-center gap-1.5 text-sm font-medium">
          {label}
          {help ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  className="text-muted-foreground/70 hover:text-foreground -m-1 cursor-help p-1 transition-colors"
                  aria-label={typeof label === 'string' ? label : undefined}
                >
                  <LuInfo className="size-3.5" aria-hidden />
                </button>
              </TooltipTrigger>
              <TooltipContent className="max-w-72 text-xs leading-relaxed">{help}</TooltipContent>
            </Tooltip>
          ) : null}
        </label>
        {sublabel ? (
          <span className="text-muted-foreground text-xs leading-snug">{sublabel}</span>
        ) : null}
      </div>
      {children}
    </div>
  )
}
