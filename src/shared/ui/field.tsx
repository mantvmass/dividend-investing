import { useState, type ReactNode } from 'react'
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
  /*
   * Held here rather than left to the tooltip, because there is no hover on a
   * phone: a tooltip that only answers to a pointer puts every explanation in
   * this app out of reach of half its readers. Tapping toggles it instead, and
   * hover still works on a desktop.
   */
  const [helpOpen, setHelpOpen] = useState(false)

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex flex-col gap-1">
        <label htmlFor={htmlFor} className="flex items-center gap-1.5 text-sm font-medium">
          {label}
          {help ? (
            <Tooltip open={helpOpen} onOpenChange={setHelpOpen}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => setHelpOpen((open) => !open)}
                  className="text-muted-foreground/70 hover:text-foreground -m-1.5 cursor-help p-1.5 transition-colors"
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
