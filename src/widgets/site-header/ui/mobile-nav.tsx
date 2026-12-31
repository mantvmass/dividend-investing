import { useState } from 'react'
import { LuHouse, LuLayoutGrid } from 'react-icons/lu'
import { NavLink } from 'react-router'
import { ROUTES } from '@/shared/config/routes'
import { TOOL_GROUPS, TOOL_ICONS } from '@/shared/config/tools'
import { useDict } from '@/shared/i18n'
import { cn } from '@/shared/lib/utils'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/ui/dialog'

const TABS = [
  { key: 'home', icon: LuHouse },
  { key: 'dividend', icon: TOOL_ICONS.dividend },
  { key: 'dca', icon: TOOL_ICONS.dca },
  { key: 'portfolio', icon: TOOL_ICONS.portfolio },
] as const

const tabClass =
  'flex h-14 min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 text-[0.6875rem] transition-colors'

/** Within thumb reach: the busiest pages, and a sheet with everything else. */
export function MobileNav() {
  const d = useDict()
  const [open, setOpen] = useState(false)

  return (
    <nav
      aria-label={d.common.menu.main}
      className="border-border bg-background fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t lg:hidden"
    >
      {TABS.map(({ key, icon: Icon }) => (
        <NavLink
          key={key}
          to={ROUTES[key]}
          end
          className={({ isActive }) =>
            cn(tabClass, isActive ? 'text-foreground font-semibold' : 'text-muted-foreground')
          }
        >
          <Icon className="size-5" aria-hidden />
          {d.common.menu.short[key]}
        </NavLink>
      ))}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger className={cn(tabClass, 'text-muted-foreground')}>
          <LuLayoutGrid className="size-5" aria-hidden />
          {d.common.menu.short.all}
        </DialogTrigger>
        <DialogContent className="max-h-[85svh] overflow-y-auto">
          <DialogHeader className="text-left">
            <DialogTitle>{d.common.menu.all}</DialogTitle>
            <DialogDescription className="sr-only">{d.common.tagline}</DialogDescription>
          </DialogHeader>
          {TOOL_GROUPS.map((group) => (
            <section key={group.key}>
              <h3 className="text-muted-foreground mb-1 text-xs font-medium">
                {d.common.menu.groups[group.key]}
              </h3>
              {group.tools.map((key) => {
                const Icon = TOOL_ICONS[key]
                return (
                  <NavLink
                    key={key}
                    to={ROUTES[key]}
                    onClick={() => setOpen(false)}
                    className="aria-[current=page]:bg-muted -mx-2 flex min-h-11 items-center gap-3 rounded-md px-2 text-sm aria-[current=page]:font-medium"
                  >
                    <Icon className="text-muted-foreground size-4 shrink-0" aria-hidden />
                    {d.common.nav[key]}
                  </NavLink>
                )
              })}
            </section>
          ))}
        </DialogContent>
      </Dialog>
    </nav>
  )
}
