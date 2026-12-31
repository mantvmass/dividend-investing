import { LuChevronDown } from 'react-icons/lu'
import { NavLink, useLocation } from 'react-router'
import { ROUTES } from '@/shared/config/routes'
import { TOOL_GROUPS, TOOL_ICONS } from '@/shared/config/tools'
import { useDict } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'

/** One menu per group. Phones use the bottom bar instead. */
export function DesktopNav() {
  const d = useDict()
  const { pathname } = useLocation()

  return (
    <nav aria-label={d.common.menu.main} className="hidden items-center gap-1 lg:flex">
      {TOOL_GROUPS.map((group) => {
        const active = group.tools.some((key) => ROUTES[key] === pathname)
        return (
          <DropdownMenu key={group.key} modal={false}>
            <DropdownMenuTrigger
              className={cn(
                'focus-visible:ring-ring flex cursor-pointer items-center gap-1 rounded-md px-3 py-1.5 text-sm transition-colors outline-none focus-visible:ring-2',
                active
                  ? 'bg-muted text-foreground font-medium'
                  : 'text-muted-foreground hover:text-foreground data-[state=open]:text-foreground',
              )}
            >
              {d.common.menu.groups[group.key]}
              <LuChevronDown className="size-3.5" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-60">
              {group.tools.map((key) => {
                const Icon = TOOL_ICONS[key]
                return (
                  <DropdownMenuItem key={key} asChild>
                    <NavLink
                      to={ROUTES[key]}
                      className="aria-[current=page]:bg-muted cursor-pointer py-2 aria-[current=page]:font-medium"
                    >
                      <Icon aria-hidden />
                      {d.common.nav[key]}
                    </NavLink>
                  </DropdownMenuItem>
                )
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        )
      })}
    </nav>
  )
}
