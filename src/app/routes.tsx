import type { RouteObject } from 'react-router'
import { RootLayout } from './layouts/root-layout'
import { HomePage } from '@/pages/home'
import { NotFoundPage } from '@/pages/not-found'
import { ROUTES } from '@/shared/config/routes'

/*
 * Home and the shell ship in the first chunk; every calculator is pulled in
 * when it is first opened. Each one carries its own charts and radix parts, so
 * loading them all up front would triple the entry bundle for no reason.
 *
 * Exported as plain route objects rather than a router so tests can mount the
 * same configuration in memory.
 */
export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    errorElement: <NotFoundPage />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: ROUTES.dividend,
        lazy: async () => ({ Component: (await import('@/pages/dividend')).DividendPage }),
      },
      {
        path: ROUTES.dca,
        lazy: async () => ({ Component: (await import('@/pages/dca')).DcaPage }),
      },
      {
        path: ROUTES.valuation,
        lazy: async () => ({ Component: (await import('@/pages/valuation')).ValuationPage }),
      },
      {
        path: ROUTES.fire,
        lazy: async () => ({ Component: (await import('@/pages/fire')).FirePage }),
      },
      {
        path: ROUTES.portfolio,
        lazy: async () => ({ Component: (await import('@/pages/portfolio')).PortfolioPage }),
      },
      {
        path: ROUTES.average,
        lazy: async () => ({ Component: (await import('@/pages/average')).AveragePage }),
      },
      {
        path: ROUTES.trade,
        lazy: async () => ({ Component: (await import('@/pages/trade')).TradePage }),
      },
      {
        path: ROUTES.funds,
        lazy: async () => ({ Component: (await import('@/pages/funds')).FundsPage }),
      },
      {
        path: ROUTES.withdraw,
        lazy: async () => ({ Component: (await import('@/pages/withdraw')).WithdrawPage }),
      },
      {
        path: ROUTES.tax,
        lazy: async () => ({ Component: (await import('@/pages/tax')).TaxPage }),
      },
      {
        path: ROUTES.rebalance,
        lazy: async () => ({ Component: (await import('@/pages/rebalance')).RebalancePage }),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
