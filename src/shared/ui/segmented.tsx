import { cn } from '@/shared/lib/utils'

type SegmentedOption<T extends string | number | boolean> = {
  value: T
  label: string
}

type SegmentedProps<T extends string | number | boolean> = {
  value: T
  onChange: (value: T) => void
  options: SegmentedOption<T>[]
  size?: 'sm' | 'md'
  className?: string
  'aria-label'?: string
}

export function Segmented<T extends string | number | boolean>({
  value,
  onChange,
  options,
  size = 'md',
  className,
  'aria-label': ariaLabel,
}: SegmentedProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(
        'bg-muted inline-flex w-full gap-1 rounded-md p-1',
        size === 'sm' ? 'min-h-8' : 'min-h-9',
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={String(option.value)}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'focus-visible:ring-ring flex-1 cursor-pointer rounded-sm px-2 py-0.5 text-center text-balance transition-colors focus-visible:ring-2 focus-visible:outline-none',
              size === 'sm' ? 'text-xs' : 'text-sm',
              active
                ? 'bg-background text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
