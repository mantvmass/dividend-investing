export const ROUTES = {
  home: '/',
  dividend: '/dividend',
  dca: '/dca',
  valuation: '/valuation',
  fire: '/fire',
  portfolio: '/portfolio',
} as const

export type RouteKey = keyof typeof ROUTES
export type RoutePath = (typeof ROUTES)[RouteKey]
