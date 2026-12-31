export const ROUTES = {
  home: '/',
  dividend: '/dividend',
  dca: '/dca',
  valuation: '/valuation',
  fire: '/fire',
  portfolio: '/portfolio',
  average: '/average',
  trade: '/trade',
  funds: '/funds',
  withdraw: '/withdraw',
  tax: '/tax',
  rebalance: '/rebalance',
} as const

export type RouteKey = keyof typeof ROUTES
export type RoutePath = (typeof ROUTES)[RouteKey]
