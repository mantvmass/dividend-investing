import { NavLink } from 'react-router'
import { navItems } from '../model/nav-items'
import { LanguageSwitcher } from '@/features/language-switcher'
import { ThemeToggle } from '@/features/theme-toggle'
import { ROUTES } from '@/shared/config/routes'
import { useDict } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'

export function SiteHeader() {
  const d = useDict()

  return (
    // Solid, not translucent. A blurred bar still lets the page scroll visibly
    // through it, and the sticky form column underneath makes that obvious.
    <header className="border-border bg-background sticky top-0 z-40 border-b">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-6 px-4">
        <NavLink to={ROUTES.home} className="shrink-0 text-sm font-semibold">
          {d.common.brand}
        </NavLink>

        <nav className="-mx-1 flex flex-1 items-center gap-0.5 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {navItems
            .filter((item) => item.key !== 'home')
            .map(({ key, to }) => (
              <NavLink
                key={key}
                to={to}
                className={({ isActive }) =>
                  cn(
                    'shrink-0 rounded-md px-2.5 py-1.5 text-sm whitespace-nowrap transition-colors',
                    isActive
                      ? 'bg-muted text-foreground font-medium'
                      : 'text-muted-foreground hover:text-foreground',
                  )
                }
              >
                {d.common.nav[key]}
              </NavLink>
            ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
