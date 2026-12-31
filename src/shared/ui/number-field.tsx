import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { useLanguage } from '@/shared/i18n'
import { formatNumber, parseNumber } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'

type NumberFieldProps = {
  id?: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  prefix?: ReactNode
  suffix?: ReactNode
  decimals?: number
  placeholder?: string
  className?: string
}

/** Digits are grouped while the field is not focused, never while typing. */
export function NumberField({
  id,
  value,
  onChange,
  min = 0,
  max,
  prefix,
  suffix,
  decimals = 0,
  placeholder,
  className,
}: NumberFieldProps) {
  const { locale } = useLanguage()
  const [draft, setDraft] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const pointerRef = useRef(false)
  const selectRef = useRef(false)

  const display = draft ?? (Number.isFinite(value) ? formatNumber(value, locale, decimals) : '')

  // Drop the draft when the value is changed from somewhere else.
  useEffect(() => {
    if (document.activeElement !== inputRef.current) setDraft(null)
  }, [value])

  // Tabbing in selects the number, but dropping the commas on focus loses that
  // selection, and typing would then add digits to the old number.
  useLayoutEffect(() => {
    if (!selectRef.current) return
    selectRef.current = false
    inputRef.current?.select()
  }, [draft])

  const commit = (raw: string) => {
    const parsed = parseNumber(raw)
    if (Number.isNaN(parsed)) {
      onChange(min)
      return
    }
    let next = Math.max(min, parsed)
    if (max !== undefined) next = Math.min(max, next)
    onChange(next)
  }

  return (
    <div
      className={cn(
        // Taller on a phone, where this is a touch target rather than a
        // pointer target.
        'border-input bg-background focus-within:border-ring focus-within:ring-ring/25 flex h-10 items-center gap-1.5 rounded-md border px-3 transition-[color,box-shadow] focus-within:ring-[3px] sm:h-9',
        className,
      )}
    >
      {prefix ? (
        <span className="text-muted-foreground shrink-0 text-sm select-none">{prefix}</span>
      ) : null}
      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={display}
        placeholder={placeholder}
        onChange={(event) => {
          setDraft(event.target.value)
          commit(event.target.value)
        }}
        onPointerDown={() => {
          pointerRef.current = true
        }}
        onFocus={(event) => {
          // A click puts the caret where it landed; anything else selects all.
          selectRef.current = !pointerRef.current
          setDraft(event.target.value.replace(/[^0-9.-]/g, ''))
        }}
        onBlur={() => {
          pointerRef.current = false
          setDraft(null)
        }}
        // 16px on small screens: anything smaller makes iOS Safari zoom the
        // whole page the moment the field takes focus.
        className="placeholder:text-muted-foreground w-full min-w-0 bg-transparent text-base font-medium tabular-nums outline-none sm:text-sm"
      />
      {suffix ? (
        <span className="text-muted-foreground shrink-0 text-sm select-none">{suffix}</span>
      ) : null}
    </div>
  )
}
