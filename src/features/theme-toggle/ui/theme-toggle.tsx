import { LuMoon, LuSun } from 'react-icons/lu'
import { useTheme } from '../model/use-theme'
import { useDict } from '@/shared/i18n'

export function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const d = useDict()

  return (
    <button
      type="button"
      onClick={toggle}
      className="text-muted-foreground hover:text-foreground flex size-9 cursor-pointer items-center justify-center rounded-md transition-colors"
      aria-label={`${d.common.theme.label}: ${theme === 'dark' ? d.common.theme.dark : d.common.theme.light}`}
      title={theme === 'dark' ? d.common.theme.light : d.common.theme.dark}
    >
      {theme === 'dark' ? (
        <LuSun className="size-4" aria-hidden />
      ) : (
        <LuMoon className="size-4" aria-hidden />
      )}
    </button>
  )
}
