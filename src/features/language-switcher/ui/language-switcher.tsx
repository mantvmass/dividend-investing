import { SUPPORTED_LANGUAGES, useDict, useLanguage } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage()
  const d = useDict()

  return (
    <div
      role="radiogroup"
      aria-label={d.common.lang.label}
      className="bg-muted flex gap-0.5 rounded-md p-0.5"
    >
      {SUPPORTED_LANGUAGES.map((code) => {
        const active = code === language
        return (
          <button
            key={code}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setLanguage(code)}
            className={cn(
              'cursor-pointer rounded-sm px-2 py-1.5 text-xs transition-colors sm:py-1',
              active
                ? 'bg-background text-foreground font-medium shadow-xs'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {code.toUpperCase()}
          </button>
        )
      })}
    </div>
  )
}
