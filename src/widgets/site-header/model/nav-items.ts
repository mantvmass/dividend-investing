import { ROUTES, type RouteKey, type RoutePath } from '@/shared/config/routes'

export type NavItem = {
  key: RouteKey
  to: RoutePath
}

export const navItems: NavItem[] = [
  { key: 'home', to: ROUTES.home },
  { key: 'dividend', to: ROUTES.dividend },
  { key: 'dca', to: ROUTES.dca },
  { key: 'valuation', to: ROUTES.valuation },
  { key: 'fire', to: ROUTES.fire },
  { key: 'portfolio', to: ROUTES.portfolio },
]
