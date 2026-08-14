import { useCallback, useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'ledger.theme'

/** What a first time visitor gets. The system preference does not override it. */
export const DEFAULT_THEME: Theme = 'dark'

function readTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    // Storage can be blocked; fall through to the default.
  }
  return DEFAULT_THEME
}

/** Matches --background in each palette, for the browser and app chrome. */
const CHROME_COLOR: Record<Theme, string> = { light: '#ffffff', dark: '#131417' }

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  document.documentElement.style.colorScheme = theme

  // Installed on a phone, this is the colour of the status bar above the app.
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (meta) meta.content = CHROME_COLOR[theme]
}

/** Paired with the inline script in index.html, which applies it before paint. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(DEFAULT_THEME)

  useEffect(() => {
    const initial = readTheme()
    setTheme(initial)
    applyTheme(initial)
  }, [])

  const toggle = useCallback(() => {
    setTheme((current) => {
      const next: Theme = current === 'dark' ? 'light' : 'dark'
      applyTheme(next)
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next)
      } catch {
        // Not being able to remember the choice is not worth an error.
      }
      return next
    })
  }, [])

  return { theme, toggle }
}
