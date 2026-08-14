import { LuGithub } from 'react-icons/lu'
import { NavLink } from 'react-router'
import { navItems } from '../model/nav-items'
import { InstallButton } from '@/features/install-app'
import { LanguageSwitcher } from '@/features/language-switcher'
import { ThemeToggle } from '@/features/theme-toggle'
import { ROUTES } from '@/shared/config/routes'
import { REPO_URL } from '@/shared/config/site'
import { useDict } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'

export function SiteHeader() {
  const d = useDict()

  return (
    // Solid, not translucent. A blurred bar still lets the page scroll visibly
    // through it, and the sticky form column underneath makes that obvious.
    <header className="border-border bg-background sticky top-0 z-40 border-b">
      {/*
       * One grid, two shapes. Narrow screens put the brand and the controls on
       * the first row and give the whole second row to the navigation, which
       * is the only way five Thai labels stay readable next to a phone sized
       * brand. From lg up it collapses to the usual single bar. The links are
       * written once either way: a second copy would be a second tab stop and
       * a duplicate for screen readers.
       */}
      <div className="mx-auto grid w-full max-w-6xl grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 px-4 py-2 lg:h-14 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-x-6 lg:py-0">
        <NavLink
          to={ROUTES.home}
          className="col-start-1 row-start-1 flex shrink-0 items-center gap-2 text-sm font-semibold"
        >
          <img
            src={`${import.meta.env.BASE_URL}ledger.svg`}
            alt=""
            width={24}
            height={24}
            className="size-6 rounded-sm"
          />
          {d.common.brand}
        </NavLink>

        <nav
          className="col-span-2 col-start-1 row-start-2 -mx-1 flex items-center gap-0.5 overflow-x-auto overscroll-x-contain px-1 pt-1.5 [scrollbar-width:none] lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:pt-0 [&::-webkit-scrollbar]:hidden"
        >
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

        <div className="col-start-2 row-start-1 flex shrink-0 items-center justify-end gap-1 lg:col-start-3">
          <InstallButton />

          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            title={d.common.repo.title}
            aria-label={d.common.repo.title}
            className="text-muted-foreground hover:text-foreground flex size-9 items-center justify-center rounded-md transition-colors"
          >
            <LuGithub className="size-4" aria-hidden />
          </a>

          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
