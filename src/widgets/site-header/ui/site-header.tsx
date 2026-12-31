import { LuGithub } from 'react-icons/lu'
import { NavLink } from 'react-router'
import { DesktopNav } from './desktop-nav'
import { InstallButton } from '@/features/install-app'
import { LanguageSwitcher } from '@/features/language-switcher'
import { ThemeToggle } from '@/features/theme-toggle'
import { ROUTES } from '@/shared/config/routes'
import { REPO_URL } from '@/shared/config/site'
import { useDict } from '@/shared/i18n'

export function SiteHeader() {
  const d = useDict()

  return (
    // Solid, not translucent. A blurred bar still lets the page scroll visibly
    // through it, and the sticky form column underneath makes that obvious.
    <header className="border-border bg-background sticky top-0 z-40 border-b">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-3 px-4 lg:gap-6">
        <NavLink
          to={ROUTES.home}
          className="flex min-w-0 items-center gap-2 text-sm font-semibold lg:shrink-0"
        >
          <img
            src={`${import.meta.env.BASE_URL}ledger.svg`}
            alt=""
            width={24}
            height={24}
            className="size-6 shrink-0 rounded-sm"
          />
          <span className="truncate">{d.common.brand}</span>
        </NavLink>

        <DesktopNav />

        <div className="ml-auto flex shrink-0 items-center gap-1">
          <InstallButton />

          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            title={d.common.repo.title}
            aria-label={d.common.repo.title}
            className="text-muted-foreground hover:text-foreground hidden size-9 items-center sm:flex justify-center rounded-md transition-colors"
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
